import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId, CORS_HEADERS } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { fetchAiJobs, CandidateJobQuery } from "@/lib/job-matcher";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function safeJsonParse<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function secretsMatch(provided: string | null, configured: string | undefined): boolean {
  if (!provided || !configured) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * GET /api/jobs/radar
 * On-demand AI Job Radar that uses the authenticated candidate's real profile:
 * - Specific target roles (from resume/profile)
 * - Preferred location (e.g. Dubai, Riyadh, London, Bangalore, Remote)
 * - Extracted technical skills
 * - Semantic ATS scoring with matchedSkills, missingSkills, fitReason
 * - Strict deduplication against existing saved jobs
 */
export async function GET(request: Request) {
  try {
    let userId = await getAuthenticatedUserId(request);

    // Support internal runner with webhook secret
    const { searchParams } = new URL(request.url);
    const queryUserId = searchParams.get("userId");
    const authSecret = request.headers.get("x-webhook-secret");
    const configuredSecret = process.env.N8N_WEBHOOK_SECRET;

    if (queryUserId && secretsMatch(authSecret, configuredSecret)) {
      userId = queryUserId;
    }

    if (!userId) {
      return apiError("Unauthorized", 401);
    }

    const rl = await checkRateLimit(request, { userId, preset: "ai", keyPrefix: "jobs-radar" });
    if (!rl.success) {
      return apiError(
        "Rate limit exceeded for AI job radar. Please try again later.",
        429,
        "RATE_LIMITED",
        undefined,
        { headers: rateLimitHeaders(rl) }
      );
    }

    // 1. Fetch user profile from database (excluding large resumeData blob)
    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: {
        targetRoles: true,
        skills: true,
        experience: true,
        preferences: true,
        location: true,
        summary: true,
      },
    });

    if (!profile) {
      return apiError("Profile not found. Please upload a resume first.", 404);
    }

    const targetRoles = safeJsonParse<string[]>(profile.targetRoles, []);
    const skills = safeJsonParse<string[]>(profile.skills, []);
    const experience = safeJsonParse<Array<{ title?: string; company?: string; location?: string; duration?: string }>>(
      profile.experience,
      []
    );
    const preferences = safeJsonParse<Record<string, unknown>>(profile.preferences, {});

    // 2. Resolve preferred location
    const candidateLocation =
      (Array.isArray(preferences.locations) && preferences.locations.length > 0
        ? String(preferences.locations[0])
        : null) ||
      profile.location ||
      experience[0]?.location ||
      "Remote";

    // 3. Resolve preferred role
    const candidateRole =
      targetRoles[0] ||
      experience[0]?.title ||
      "Software Engineer";

    // 4. Fetch and ATS-score real jobs with full candidate context
    const query: CandidateJobQuery = {
      role: candidateRole,
      location: candidateLocation,
      skills,
      preferences,
      summary: profile.summary,
      experience,
    };

    const matchedJobs = await fetchAiJobs(query);

    if (matchedJobs.length === 0) {
      return apiSuccess({
        message: "No new active vacancies found matching criteria",
        role: candidateRole,
        location: candidateLocation,
        jobs: [],
      });
    }

    // 5. Save top jobs into database and attach to user Wishlist (batch duplicate check to avoid N+1)
    const limit = 5;
    const toSave = matchedJobs.slice(0, limit);

    const existingJobs = await prisma.job.findMany({
      where: {
        userId,
        OR: toSave.map((item) => ({
          title: item.title,
          company: item.company,
        })),
      },
    });

    const existingMap = new Map(
      existingJobs.map((j) => [`${j.title}::${j.company ?? ""}`, j])
    );

    const savedJobs = [];

    for (const item of toSave) {
      const key = `${item.title}::${item.company ?? ""}`;
      let jobRecord = existingMap.get(key);

      if (!jobRecord) {
        jobRecord = await prisma.job.create({
          data: {
            userId,
            title: item.title,
            company: item.company,
            location: item.location,
            salary: item.salary,
            jobType: item.jobType,
            description: item.description,
            requirements: item.requirements,
            sourceUrl: item.sourceUrl,
            source: "n8n_radar",
            matchScore: item.matchScore,
          },
        });
        existingMap.set(key, jobRecord);

        // Initialize application in Wishlist status
        await prisma.application.create({
          data: {
            userId,
            jobId: jobRecord.id,
            status: "wishlist",
            statusHistory: JSON.stringify([
              {
                from: "created",
                to: "wishlist",
                date: new Date().toISOString(),
                note: `Discovered by Daily Radar for ${candidateRole} in ${candidateLocation}`,
              },
            ]),
          },
        });
      }

      // Enrich saved record with ATS fields (returned in-memory, not persisted separately)
      savedJobs.push({
        ...jobRecord,
        matchedSkills: item.matchedSkills,
        missingSkills: item.missingSkills,
        fitReason: item.fitReason,
      });
    }

    return apiSuccess({
      role: candidateRole,
      location: candidateLocation,
      skillsCount: skills.length,
      jobs: savedJobs,
    });
  } catch (error) {
    return handleApiError(error, "Failed to run AI job radar", {
      route: "/api/jobs/radar",
    });
  }
}
