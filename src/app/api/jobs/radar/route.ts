import { getAuthenticatedUserId, CORS_HEADERS } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { fetchAiJobs, CandidateJobQuery } from "@/lib/job-matcher";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { NextResponse } from "next/server";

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

/**
 * GET /api/jobs/radar
 * On-demand AI Job Radar that uses the authenticated candidate's real profile:
 * - Specific target roles (from resume/profile)
 * - Preferred location (e.g. Dubai, Riyadh, London, Bangalore, Remote)
 * - Extracted technical skills
 * - Strict 7-day recency window (active, non-expired jobs only)
 * - Regional platform routing (Bayt, NaukriGulf, LinkedIn, Indeed, Greenhouse, Lever)
 */
export async function GET(request: Request) {
  try {
    let userId = await getAuthenticatedUserId(request);

    // Support internal runner with webhook secret
    const { searchParams } = new URL(request.url);
    const queryUserId = searchParams.get("userId");
    const authSecret = request.headers.get("x-webhook-secret");
    const configuredSecret = process.env.N8N_WEBHOOK_SECRET;

    if (queryUserId && configuredSecret && authSecret === configuredSecret) {
      userId = queryUserId;
    }

    if (!userId) {
      return apiError("Unauthorized", 401);
    }

    // 1. Fetch user profile from database
    const profile = await prisma.profile.findUnique({
      where: { userId },
    });

    if (!profile) {
      return apiError("Profile not found. Please upload a resume first.", 404);
    }

    const targetRoles = safeJsonParse<string[]>(profile.targetRoles, []);
    const skills = safeJsonParse<string[]>(profile.skills, []);
    const experience = safeJsonParse<Array<{ title?: string; location?: string }>>(profile.experience, []);
    const preferences = safeJsonParse<Record<string, unknown>>(profile.preferences, {});

    // 2. Resolve preferred location
    const candidateLocation =
      (Array.isArray(preferences.locations) && preferences.locations.length > 0
        ? preferences.locations[0]
        : null) ||
      profile.location ||
      experience[0]?.location ||
      "Remote";

    // 3. Resolve preferred role
    const candidateRole =
      targetRoles[0] ||
      experience[0]?.title ||
      "Software Engineer";

    // 4. Fetch fresh, unexpired jobs via AI with strict 7-day recency filter
    const query: CandidateJobQuery = {
      role: candidateRole,
      location: candidateLocation,
      skills,
      preferences,
      summary: profile.summary,
    };

    const matchedJobs = await fetchAiJobs(query);

    if (matchedJobs.length === 0) {
      return apiSuccess({
        message: "No new active vacancies found matching criteria within the last 7 days",
        role: candidateRole,
        location: candidateLocation,
        jobs: [],
      });
    }

    // 5. Save top jobs into database and attach to user Wishlist
    const limit = 5;
    const toSave = matchedJobs.slice(0, limit);
    const savedJobs = [];

    for (const item of toSave) {
      const existing = await prisma.job.findFirst({
        where: {
          userId,
          title: item.title,
          company: item.company,
        },
      });

      let jobRecord = existing;
      if (!existing) {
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

      savedJobs.push(jobRecord);
    }

    return apiSuccess({
      role: candidateRole,
      location: candidateLocation,
      skillsCount: skills.length,
      jobs: savedJobs,
    });
  } catch (error) {
    return handleApiError(error, "Failed to run AI job radar");
  }
}
