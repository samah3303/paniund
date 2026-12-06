import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { getJobSearchRecommendations } from "@/lib/ai-tools";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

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

export async function GET(request: Request) {
  let userId: string | null = null;
  try {
    userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }

    const rl = await checkRateLimit(request, {
      userId,
      preset: "ai",
      keyPrefix: "ai:jobs-match",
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

    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: {
        resumeText: true,
        targetRoles: true,
        skills: true,
      },
    });

    if (!profile?.resumeText) {
      return apiSuccess({
        matches: [],
        hasResume: false,
        message: "No resume found. Please upload your resume first.",
      });
    }

    const targetRoles = parseStringArray(profile.targetRoles);
    const skills = parseStringArray(profile.skills);

    const recommendations = await getJobSearchRecommendations(
      profile.resumeText,
      targetRoles,
      skills,
    );

    await prisma.activityLog.create({
      data: {
        userId,
        action: "job_match_requested",
        details: "Generated job search recommendations",
      },
    });

    logger.info("Generated job match recommendations", {
      route: "/api/jobs/match",
      userId,
    });

    return apiSuccess(recommendations, 200, { headers: rateLimitHeaders(rl) });
  } catch (error) {
    return handleApiError(error, "Failed to get job recommendations", {
      route: "/api/jobs/match",
      userId: userId ?? undefined,
    });
  }
}
