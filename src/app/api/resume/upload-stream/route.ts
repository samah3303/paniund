import { getAuthenticatedUserId } from "@/lib/api-auth";
import {
  MAX_RESUME_FILE_SIZE_BYTES,
  parseResumeFile,
  extractProfileFromResume,
} from "@/lib/resume-parser";
import { autoPopulateJobsForUser } from "@/lib/job-matcher";
import { analyzeAtsScore } from "@/lib/ai-tools";
import { indexDocumentChunks } from "@/lib/embeddings";
import { logger } from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeEmail, sanitizePromptInput, sanitizeText } from "@/lib/sanitize";
import {
  createOnboardingUser,
  findUserByEmailForUpload,
  getProfileForPreferenceMerge,
  logResumeActivity,
  updateUserNameIfPresent,
  upsertResumeProfile,
} from "@/lib/db/resume";

const ALLOWED_EXTENSIONS = new Set(["pdf", "docx", "doc", "txt"]);

function formatSseEvent(event: string, payload: Record<string, unknown>): string {
  return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}

export async function POST(request: Request) {
  const routeLogger = logger.child({ route: "/api/resume/upload-stream" });
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, payload: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(formatSseEvent(event, payload)));
      };

      try {
        const authUserId = await getAuthenticatedUserId(request);

        const rateLimitResult = await checkRateLimit(request, {
          userId: authUserId,
          preset: "upload",
          keyPrefix: "resume-upload-stream",
        });
        if (!rateLimitResult.success) {
          send("error", {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Too many resume upload requests. Please try again later.",
          });
          controller.close();
          return;
        }

        send("progress", {
          stage: "validating",
          progress: 15,
          message: "Validating file & checking format...",
        });

        const formData = await request.formData();
        const fileEntry = formData.get("file");

        if (!(fileEntry instanceof File) || fileEntry.size <= 0) {
          send("error", {
            code: "MISSING_FILE",
            message: "Please select a valid PDF, DOCX, or TXT resume file.",
          });
          controller.close();
          return;
        }

        if (fileEntry.size > MAX_RESUME_FILE_SIZE_BYTES) {
          send("error", {
            code: "FILE_TOO_LARGE",
            message: "Resume file is too large. Maximum size is 5MB.",
          });
          controller.close();
          return;
        }

        const safeFileName = sanitizeText(fileEntry.name || "resume.pdf");
        const ext = safeFileName.split(".").pop()?.toLowerCase() ?? "";
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          send("error", {
            code: "UNSUPPORTED_FORMAT",
            message: "Unsupported file format. Please upload a PDF, DOCX, DOC, or TXT file.",
          });
          controller.close();
          return;
        }

        send("progress", {
          stage: "parsing",
          progress: 40,
          message: "Extracting text, skills, and contact info...",
        });

        const buffer = Buffer.from(await fileEntry.arrayBuffer());
        const resumeText = await parseResumeFile(buffer, fileEntry.type || "application/pdf", safeFileName);
        if (!resumeText || resumeText.trim().length < 30) {
          send("error", {
            code: "EMPTY_RESUME",
            message: "Could not extract enough text from this file. Please upload a text-based PDF or DOCX.",
          });
          controller.close();
          return;
        }

        const extracted = await extractProfileFromResume(resumeText);
        const extractedEmail = extracted.email ? sanitizeEmail(extracted.email) : null;

        send("progress", {
          stage: "analyzing",
          progress: 70,
          message: "Scoring resume against ATS criteria...",
        });

        let atsAnalysis: {
          overallScore?: number;
          keywordScore?: number;
          formatScore?: number;
          impactScore?: number;
          quantificationScore?: number;
          details?: unknown;
          recommendations?: unknown;
        } | null = null;
        let atsScore = 0;
        let atsDetails: string | null = null;
        let recommendations: string | null = null;

        try {
          const analysis = await analyzeAtsScore(sanitizePromptInput(resumeText, 8000));
          atsAnalysis = analysis;
          atsScore = analysis.overallScore;
          atsDetails = JSON.stringify({
            keywordScore: analysis.keywordScore,
            formatScore: analysis.formatScore,
            impactScore: analysis.impactScore,
            quantificationScore: analysis.quantificationScore,
            details: analysis.details,
          });
          recommendations = JSON.stringify(analysis.recommendations);
        } catch (analysisErr) {
          routeLogger.warn("ATS score analysis failed during stream upload", {
            error: analysisErr instanceof Error ? analysisErr.message : "unknown",
          });
        }

        send("progress", {
          stage: "saving",
          progress: 90,
          message: "Preparing your personalized ATS report...",
        });

        let userId: string | null = authUserId;
        let isNewUser = false;
        let requiresLogin = false;

        if (!userId && extractedEmail) {
          const existingUser = await findUserByEmailForUpload(extractedEmail);
          if (existingUser) {
            if (existingUser.passwordHash) {
              requiresLogin = true;
            } else {
              userId = existingUser.id;
              isNewUser = true;
            }
          } else {
            const newUser = await createOnboardingUser(extractedEmail, extracted.name || null);
            userId = newUser.id;
            isNewUser = true;
          }
        }

        if (userId) {
          const existingProfile = await getProfileForPreferenceMerge(userId);
          const candidateLocation =
            extracted.location ||
            extracted.country ||
            existingProfile?.location ||
            "Remote";

          await upsertResumeProfile(userId, {
            resumeText,
            resumeFileName: safeFileName,
            resumeMimeType: fileEntry.type || "application/octet-stream",
            phone: extracted.phone || undefined,
            location: candidateLocation,
            skills: JSON.stringify(extracted.skills || []),
            experience: JSON.stringify(extracted.experience || []),
            education: JSON.stringify(extracted.education || []),
            targetRoles: JSON.stringify(
              extracted.targetRole ? [extracted.targetRole] : []
            ),
            atsScore,
            preferences: existingProfile?.preferences || JSON.stringify({}),
            recommendations: recommendations ?? undefined,
          });

          if (extracted.name) {
            await updateUserNameIfPresent(userId, extracted.name);
          }

          await logResumeActivity(userId, safeFileName, String(atsScore));
          autoPopulateJobsForUser(userId).catch(() => {});
        }

        send("complete", {
          stage: "complete",
          progress: 100,
          message: "Your ATS report is ready!",
          data: {
            userId,
            extractedEmail,
            detectedName: extracted.name || null,
            isNewUser,
            requiresLogin,
            isGuest: !authUserId,
            atsScore,
            atsAnalysis,
            fileName: safeFileName,
          },
        });
      } catch (err) {
        routeLogger.error("Streaming upload failed", {
          error: err instanceof Error ? err.message : String(err),
        });
        send("error", {
          code: "UPLOAD_FAILED",
          message:
            err instanceof Error
              ? err.message
              : "Upload failed. Please upload a standard PDF or DOCX file.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
