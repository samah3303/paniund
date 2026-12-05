import { getAuthenticatedUserId } from "@/lib/api-auth";
import { apiError } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { sanitizePromptInput } from "@/lib/sanitize";
import { getResumeTextForAnalysis } from "@/lib/db/resume";

export async function POST(request: Request) {
  const routeLogger = logger.child({ route: "/api/resume/analyze-stream" });

  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401, "UNAUTHORIZED");
    }

    const agentServiceUrl = process.env.AGENT_SERVICE_URL?.trim();
    if (!agentServiceUrl) {
      return apiError(
        "Agent service is not configured",
        503,
        "AGENT_SERVICE_UNAVAILABLE"
      );
    }

    const rateLimitResult = await checkRateLimit(request, {
      userId,
      preset: "ai",
      keyPrefix: "resume-analyze-stream",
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

    const body = await request.json().catch(() => ({}));
    const jobDescription =
      typeof body?.jobDescription === "string"
        ? sanitizePromptInput(body.jobDescription, 4000)
        : "";
    const threadId =
      typeof body?.threadId === "string" ? body.threadId : undefined;

    const sanitizedResumeText = sanitizePromptInput(profile.resumeText, 8000);
    const targetUrl = `${agentServiceUrl.replace(/\/+$/, "")}/api/v1/workflows/analyze`;

    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Agent-Secret": process.env.AGENT_SERVICE_SECRET ?? "",
      },
      body: JSON.stringify({
        user_id: userId,
        resume_text: sanitizedResumeText,
        job_description: jobDescription,
        thread_id: threadId,
      }),
    });

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text().catch(() => "Upstream error");
      routeLogger.error("Agent service returned error", {
        status: upstream.status,
        errText,
      });
      return apiError(
        "Agent workflow service failed",
        upstream.status >= 500 ? 502 : upstream.status,
        "AGENT_SERVICE_ERROR"
      );
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        ...rateLimitHeaders(rateLimitResult),
      },
    });
  } catch (error) {
    routeLogger.error("Failed to proxy analyze-stream", {
      error: error instanceof Error ? error.message : String(error),
    });
    return apiError("Failed to stream resume analysis", 500, "INTERNAL_ERROR");
  }
}
