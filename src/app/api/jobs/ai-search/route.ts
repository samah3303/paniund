import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { fetchAiJobs } from "@/lib/job-matcher";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { sanitizePromptInput } from "@/lib/sanitize";
import { JobPreferences } from "@/types";

const aiSearchBodySchema = z
  .object({
    prompt: z.string().max(200).optional(),
    location: z.string().max(120).optional(),
    remote: z.boolean().optional(),
  })
  .optional()
  .default({});

function parseStringArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
    return [raw.trim()].filter(Boolean);
  } catch {
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }
}

export async function POST(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }

    const rl = await checkRateLimit(request, {
      userId,
      preset: "ai",
      keyPrefix: "ai:jobs-search",
    });
    if (!rl.success) {
      return apiError(
        "Rate limit exceeded. Please try again shortly.",
        429,
        "RATE_LIMITED",
        { retryAfter: rl.retryAfterSeconds },
        { headers: rateLimitHeaders(rl) },
      );
    }

    const rawBody: unknown = await request.json().catch(() => ({}));
    const parsedBody = aiSearchBodySchema.parse(rawBody);
    const customPrompt = parsedBody.prompt
      ? sanitizePromptInput(parsedBody.prompt, 200)
      : undefined;
    const customLocation = parsedBody.location
      ? sanitizePromptInput(parsedBody.location, 120)
      : undefined;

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

    const targetRoles = parseStringArray(profile?.targetRoles ?? null);
    const skills = parseStringArray(profile?.skills ?? null);

    let experience: Array<{ title?: string; company?: string; location?: string; duration?: string }> = [];
    if (profile?.experience) {
      try {
        const parsed: unknown = JSON.parse(profile.experience);
        experience = Array.isArray(parsed)
          ? (parsed as Array<{ title?: string; company?: string; location?: string; duration?: string }>)
          : [];
      } catch {
        experience = [];
      }
    }

    let prefs: JobPreferences = {};
    if (profile?.preferences) {
      try {
        prefs = JSON.parse(profile.preferences) as JobPreferences;
      } catch {
        prefs = {};
      }
    }

    const preferredLoc = parsedBody.remote
      ? "Remote"
      : customLocation ||
        (prefs.locations && prefs.locations.length > 0 ? prefs.locations[0] : null) ||
        profile?.location ||
        experience[0]?.location ||
        "Remote";

    if (parsedBody.remote) {
      const modes = new Set(prefs.workModes ?? []);
      modes.add("Remote");
      prefs.workModes = Array.from(modes);
    }

    const candidateRole =
      customPrompt ||
      targetRoles[0] ||
      experience[0]?.title ||
      "Professional";

    // Pass full candidate profile context for semantic ATS scoring
    const formattedJobs = await fetchAiJobs({
      role: candidateRole,
      location: preferredLoc,
      skills,
      preferences: prefs,
      summary: profile?.summary,
      experience,
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: "ai_job_search",
        details: `Searched for "${candidateRole}" in ${preferredLoc} (${formattedJobs.length} matches found)`,
      },
    });

    logger.info("Completed AI job search", {
      route: "/api/jobs/ai-search",
      userId,
      resultCount: formattedJobs.length,
    });

    return apiSuccess(
      {
        query: `${candidateRole} in ${preferredLoc}`,
        totalFound: formattedJobs.length,
        jobs: formattedJobs.map((job) => ({
          ...job,
          matchedSkills: job.matchedSkills,
          missingSkills: job.missingSkills,
          fitReason: job.fitReason,
        })),
      },
      200,
      { headers: rateLimitHeaders(rl) },
    );
  } catch (error) {
    return handleApiError(error, "Failed to search for jobs", {
      route: "/api/jobs/ai-search",
      userId: userId ?? undefined,
    });
  }
}
