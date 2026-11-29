import { getAuthenticatedUserId } from "@/lib/api-auth";
import { analyzeAtsScore } from "@/lib/ai-tools";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { sanitizePromptInput } from "@/lib/sanitize";
import {
  getResumeTextForAnalysis,
  logResumeActivity,
  updateProfileAtsAnalysis,
} from "@/lib/db/resume";

export async function POST(request: Request) {
  const routeLogger = logger.child({ route: "/api/resume/analyze" });

  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const rateLimitResult = await checkRateLimit(request, {
      userId,
      preset: "ai",
      keyPrefix: "resume-analyze",
    });
    if (!rateLimitResult.success) {
      return apiError(
        "Too many analysis requests. Please try again later.",
        429,
        "RATE_LIMIT_EXCEEDED",
        undefined,
        { headers: rateLimitHeaders(rateLimitResult) }
      );
    }

    const profile = await getResumeTextForAnalysis(userId);
    if (!profile?.resumeText) {
      return apiError(
        "No resume found. Please upload your resume first.",
        404,
        "RESUME_NOT_FOUND"
      );
    }

    const sanitizedResumeText = sanitizePromptInput(profile.resumeText, 8000);
    const analysis = await analyzeAtsScore(sanitizedResumeText);

    await updateProfileAtsAnalysis(userId, {
      overallScore: analysis.overallScore,
      atsBreakdown: JSON.stringify({
        keywordScore: analysis.keywordScore,
        formatScore: analysis.formatScore,
        impactScore: analysis.impactScore,
        quantificationScore: analysis.quantificationScore,
        details: analysis.details,
      }),
      recommendations: JSON.stringify(analysis.recommendations),
    });

    await logResumeActivity(
      userId,
      "resume_analyzed",
      `ATS score: ${analysis.overallScore}/100`
    );

    routeLogger.info("Resume ATS analysis completed", {
      userId,
      overallScore: analysis.overallScore,
    });

    return apiSuccess(
      {
        overallScore: analysis.overallScore,
        keywordScore: analysis.keywordScore,
        formatScore: analysis.formatScore,
        impactScore: analysis.impactScore,
        quantificationScore: analysis.quantificationScore,
        details: analysis.details,
        recommendations: analysis.recommendations,
      },
      200,
      { headers: rateLimitHeaders(rateLimitResult) }
    );
  } catch (error) {
    return handleApiError(error, "Failed to analyze resume", {
      route: "/api/resume/analyze",
    });
  }
}
