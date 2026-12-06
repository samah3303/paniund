import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import {
  MAX_RESUME_FILE_SIZE_BYTES,
  parseResumeFile,
  extractProfileFromResume,
} from "@/lib/resume-parser";
import { autoPopulateJobsForUser } from "@/lib/job-matcher";
import { analyzeAtsScore } from "@/lib/ai-tools";
import { indexDocumentChunks } from "@/lib/embeddings";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { sanitizeEmail, sanitizePromptInput, sanitizeText } from "@/lib/sanitize";
import {
  createOnboardingUser,
  findUserByEmailForUpload,
  getProfileForPreferenceMerge,
  getUserSummary,
  logResumeActivity,
  updateUserNameIfPresent,
  upsertResumeProfile,
} from "@/lib/db/resume";

const ALLOWED_EXTENSIONS = new Set(["pdf", "docx", "doc", "txt"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/x-pdf",
  "application/acrobat",
  "applications/vnd.pdf",
  "text/pdf",
  "text/x-pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "text/plain",
  "application/octet-stream",
  "",
]);

const emailSchema = z.string().email("Invalid email address format");

interface ParsedPreferences {
  locations?: string[];
  platforms?: string[];
  keywords?: string[];
  [key: string]: unknown;
}

function safeParsePreferences(raw: string | null | undefined): ParsedPreferences {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
      return parsed as ParsedPreferences;
    }
    return {};
  } catch {
    return {};
  }
}

function safeParseJsonArray<T>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  const routeLogger = logger.child({ route: "/api/resume/upload" });

  try {
    const authUserId = await getAuthenticatedUserId(request);

    const rateLimitResult = await checkRateLimit(request, {
      userId: authUserId,
      preset: "upload",
      keyPrefix: "resume-upload",
    });
    if (!rateLimitResult.success) {
      return apiError(
        "Too many resume upload requests. Please try again later.",
        429,
        "RATE_LIMIT_EXCEEDED",
        undefined,
        { headers: rateLimitHeaders(rateLimitResult) }
      );
    }

    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return apiError("No resume file provided.", 400, "MISSING_FILE");
    }

    if (fileEntry.size <= 0) {
      return apiError("Uploaded resume file is empty.", 400, "EMPTY_FILE");
    }

    if (fileEntry.size > MAX_RESUME_FILE_SIZE_BYTES) {
      return apiError("File size must be under 10MB.", 400, "FILE_TOO_LARGE");
    }

    const safeFileName = sanitizeText(fileEntry.name) || "resume";
    const extension = safeFileName.split(".").pop()?.toLowerCase();
    if (!extension || !ALLOWED_EXTENSIONS.has(extension)) {
      return apiError(
        "Invalid file type. Only PDF, DOCX, DOC, and TXT resumes are supported.",
        400,
        "INVALID_FILE_TYPE"
      );
    }

    const normalizedMime = (fileEntry.type || "").toLowerCase().trim();
    const isMimePermitted =
      ALLOWED_MIME_TYPES.has(normalizedMime) ||
      (extension === "pdf" && normalizedMime.includes("pdf"));

    if (!isMimePermitted) {
      return apiError("Unsupported MIME type detected.", 400, "UNSUPPORTED_MIME_TYPE");
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.byteLength > MAX_RESUME_FILE_SIZE_BYTES) {
      return apiError("File size must be under 10MB.", 400, "FILE_TOO_LARGE");
    }

    let resumeText = "";
    try {
      resumeText = await parseResumeFile(buffer, normalizedMime, safeFileName);
    } catch (parseErr) {
      const msg =
        parseErr instanceof Error
          ? parseErr.message
          : "Could not extract readable text from this file.";
      routeLogger.warn("Resume file parsing failed", {
        userId: authUserId ?? undefined,
        extension,
        reason: msg,
      });
      return apiError(msg, 422, "RESUME_PARSE_FAILED");
    }

    if (!resumeText || resumeText.trim().length < 30) {
      return apiError(
        "Could not extract readable text from the resume. If this is a scanned document or image-only PDF, please upload a text-based PDF or DOCX file.",
        422,
        "INSUFFICIENT_TEXT"
      );
    }

    const extracted = await extractProfileFromResume(resumeText);

    // Automatically analyze and calculate ATS score on initial upload
    let atsScore: number | null = null;
    let atsBreakdown: string | null = null;
    let recommendations: string | null = null;

    try {
      const sanitizedForAts = sanitizePromptInput(resumeText, 8000);
      const analysis = await analyzeAtsScore(sanitizedForAts);
      atsScore = analysis.overallScore;
      atsBreakdown = JSON.stringify({
        keywordScore: analysis.keywordScore,
        formatScore: analysis.formatScore,
        impactScore: analysis.impactScore,
        quantificationScore: analysis.quantificationScore,
        details: analysis.details,
      });
      recommendations = JSON.stringify(analysis.recommendations);
    } catch (analysisErr) {
      routeLogger.warn("Auto ATS score analysis failed during upload", {
        userId: authUserId ?? undefined,
        error: analysisErr instanceof Error ? analysisErr.message : "unknown",
      });
    }

    // Determine user — authenticated or onboarding by email
    let userId: string;
    let isNewUser = false;

    if (authUserId) {
      userId = authUserId;
    } else {
      const rawEmailEntry = formData.get("email");
      const userProvidedEmail =
        typeof rawEmailEntry === "string" && rawEmailEntry.trim()
          ? sanitizeEmail(rawEmailEntry)
          : null;

      if (userProvidedEmail) {
        const emailValidation = emailSchema.safeParse(userProvidedEmail);
        if (!emailValidation.success) {
          return apiError("Invalid email address provided.", 400, "INVALID_EMAIL");
        }
      }

      const extractedEmail = extracted.email ? sanitizeEmail(extracted.email) : null;
      const candidateEmail = userProvidedEmail || extractedEmail;

      if (!candidateEmail || !emailSchema.safeParse(candidateEmail).success) {
        return apiError(
          "We analyzed your resume, but could not detect an email address. Please enter your email to view your ATS score.",
          422,
          "EMAIL_REQUIRED",
          { detectedName: extracted.name || null }
        );
      }

      const existingUser = await findUserByEmailForUpload(candidateEmail);

      if (existingUser) {
        if (existingUser.passwordHash) {
          // Prevent unauthenticated callers from overwriting an existing registered user's profile
          return apiError(
            "An account with this email already exists. Please sign in to update your resume.",
            401,
            "AUTH_REQUIRED"
          );
        }
        userId = existingUser.id;
        isNewUser = true;
      } else {
        const newUser = await createOnboardingUser(candidateEmail, extracted.name || null);
        userId = newUser.id;
        isNewUser = true;
      }
    }

    const existingProfile = await getProfileForPreferenceMerge(userId);
    const currentPrefs = safeParsePreferences(existingProfile?.preferences);
    const existingTargetRoles = safeParseJsonArray<string>(existingProfile?.targetRoles);

    const candidateLocation =
      extracted.location ||
      extracted.country ||
      currentPrefs.locations?.[0] ||
      existingProfile?.location ||
      "Remote";

    const candidateRole =
      extracted.targetRole ||
      extracted.experience?.[0]?.title ||
      existingTargetRoles[0] ||
      "Professional";

    const prefLocations =
      Array.isArray(currentPrefs.locations) && currentPrefs.locations.length > 0
        ? currentPrefs.locations
        : [candidateLocation];

    const isGulfRegion =
      /dubai|uae|emirates|qatar|saudi|riyadh|kuwait|bahrain|oman/i.test(candidateLocation);

    const mergedPreferences = {
      ...currentPrefs,
      locations: prefLocations,
      platforms:
        Array.isArray(currentPrefs.platforms) && currentPrefs.platforms.length > 0
          ? currentPrefs.platforms
          : isGulfRegion
            ? ["naukrigulf", "indeed", "linkedin"]
            : ["linkedin", "indeed", "greenhouse_lever"],
      keywords:
        Array.isArray(currentPrefs.keywords) && currentPrefs.keywords.length > 0
          ? currentPrefs.keywords
          : extracted.skills.slice(0, 5),
    };

    const profile = await upsertResumeProfile(userId, {
      resumeText,
      resumeFileName: safeFileName,
      resumeMimeType: normalizedMime || "application/octet-stream",
      phone: extracted.phone || undefined,
      location: candidateLocation,
      targetRoles: JSON.stringify([candidateRole]),
      preferences: JSON.stringify(mergedPreferences),
      summary: extracted.summary || undefined,
      atsScore: atsScore ?? undefined,
      atsBreakdown: atsBreakdown ?? undefined,
      recommendations: recommendations ?? undefined,
      skills:
        extracted.skills.length > 0 ? JSON.stringify(extracted.skills) : undefined,
      experience:
        extracted.experience.length > 0
          ? JSON.stringify(extracted.experience)
          : undefined,
      education:
        extracted.education.length > 0
          ? JSON.stringify(extracted.education)
          : undefined,
    });

    if (extracted.name) {
      await updateUserNameIfPresent(userId, extracted.name);
    }

    // Index resume chunks asynchronously for Hybrid RAG
    void indexDocumentChunks({
      userId,
      profileId: profile.id,
      sourceType: "resume",
      text: resumeText,
      metadata: { fileName: safeFileName },
    }).catch((err) =>
      routeLogger.warn("Async resume chunk indexing failed", {
        userId,
        error: err instanceof Error ? err.message : String(err),
      })
    );

    try {
      await autoPopulateJobsForUser(userId, { maxJobs: 10 });
    } catch (jobErr) {
      routeLogger.warn("Auto job search during resume upload failed", {
        userId,
        error: jobErr instanceof Error ? jobErr.message : "unknown",
      });
    }

    await logResumeActivity(
      userId,
      "resume_uploaded",
      `Uploaded resume: ${safeFileName}${atsScore ? ` • Initial ATS Score: ${atsScore}/100` : ""}`
    );

    const user = await getUserSummary(userId);
    routeLogger.info("Resume uploaded and parsed", {
      userId,
      isNewUser,
      hasAtsScore: atsScore !== null,
    });

    return apiSuccess(
      {
        userId,
        email: user?.email ?? null,
        profile: {
          id: profile.id,
          phone: profile.phone,
          location: profile.location,
          summary: profile.summary,
          skills: safeParseJsonArray<string>(profile.skills),
          experience: safeParseJsonArray<Record<string, unknown>>(profile.experience),
          education: safeParseJsonArray<Record<string, unknown>>(profile.education),
          resumeFileName: profile.resumeFileName,
          atsScore: profile.atsScore,
        },
        isNewUser,
        requiresLogin: !isNewUser && !authUserId,
        name: extracted.name,
      },
      200,
      { headers: rateLimitHeaders(rateLimitResult) }
    );
  } catch (error) {
    return handleApiError(error, "Failed to process resume", {
      route: "/api/resume/upload",
    });
  }
}
