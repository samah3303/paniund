import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { generateFollowupEmail, streamFollowupEmail } from "@/lib/ai-tools";
import { generateFollowupSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const requestSchema = generateFollowupSchema.extend({
  stream: z.boolean().optional().default(false),
});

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
      keyPrefix: "ai:followup-email",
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

    const body: unknown = await request.json();
    const { jobId, context, tone, stream } = requestSchema.parse(body);
    const wantsStream =
      stream || request.headers.get("accept")?.includes("text/event-stream") === true;

    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: { resumeText: true },
    });

    if (!profile?.resumeText) {
      return apiError("No resume found. Please upload your resume first.", 404);
    }

    // Verify job belongs to user (anti-IDOR)
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { id: true, userId: true, title: true, company: true },
    });
    if (!job || job.userId !== userId) {
      return apiError("Job not found", 404);
    }

    const activeUserId = userId;
    const companyName = job.company || "the company";
    const chosenContext = context || "following up on application";
    const chosenTone = tone || "professional";

    if (wantsStream) {
      const result = streamFollowupEmail(
        profile.resumeText,
        job.title,
        companyName,
        chosenContext,
        chosenTone,
        async (text) => {
          if (!text.trim()) return;
          await prisma.generatedContent.create({
            data: {
              userId: activeUserId,
              jobId,
              type: "followup_email",
              content: text,
            },
          });
          await prisma.activityLog.create({
            data: {
              userId: activeUserId,
              action: "followup_email_generated",
              details: `Generated follow-up email for ${job.title} at ${job.company || "Unknown"}`,
            },
          });
        },
      );

      logger.info("Streaming follow-up email generation", {
        route: "/api/generate/followup-email",
        userId: activeUserId,
        jobId,
      });

      return result.toTextStreamResponse({
        headers: rateLimitHeaders(rl),
      });
    }

    const content = await generateFollowupEmail(
      profile.resumeText,
      job.title,
      companyName,
      chosenContext,
      chosenTone,
    );

    const saved = await prisma.generatedContent.create({
      data: {
        userId,
        jobId,
        type: "followup_email",
        content,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: "followup_email_generated",
        details: `Generated follow-up email for ${job.title} at ${job.company || "Unknown"}`,
      },
    });

    logger.info("Generated follow-up email", {
      route: "/api/generate/followup-email",
      userId,
      jobId,
    });

    return apiSuccess(
      {
        id: saved.id,
        type: saved.type,
        content: saved.content,
        createdAt: saved.createdAt,
      },
      201,
      { headers: rateLimitHeaders(rl) },
    );
  } catch (error) {
    return handleApiError(error, "Failed to generate follow-up email", {
      route: "/api/generate/followup-email",
      userId: userId ?? undefined,
    });
  }
}
