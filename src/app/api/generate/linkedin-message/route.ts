import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { generateLinkedInMessage, streamLinkedInMessage } from "@/lib/ai-tools";
import { generateLinkedInSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const requestSchema = generateLinkedInSchema.extend({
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
      keyPrefix: "ai:linkedin-message",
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
    const { jobId, messageType, type, tone, stream } = requestSchema.parse(body);
    const chosenType = messageType || type || "connection_request";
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
    const chosenTone = tone || "professional";

    if (wantsStream) {
      const result = streamLinkedInMessage(
        profile.resumeText,
        job.title,
        companyName,
        chosenType,
        chosenTone,
        async (text) => {
          if (!text.trim()) return;
          await prisma.generatedContent.create({
            data: {
              userId: activeUserId,
              jobId,
              type: "linkedin_message",
              content: text,
            },
          });
          await prisma.activityLog.create({
            data: {
              userId: activeUserId,
              action: "linkedin_message_generated",
              details: `Generated LinkedIn ${chosenType} for ${job.title} at ${job.company || "Unknown"}`,
            },
          });
        },
      );

      logger.info("Streaming LinkedIn message generation", {
        route: "/api/generate/linkedin-message",
        userId: activeUserId,
        jobId,
      });

      return result.toTextStreamResponse({
        headers: rateLimitHeaders(rl),
      });
    }

    const content = await generateLinkedInMessage(
      profile.resumeText,
      job.title,
      companyName,
      chosenType,
      chosenTone,
    );

    const saved = await prisma.generatedContent.create({
      data: {
        userId,
        jobId,
        type: "linkedin_message",
        content,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: "linkedin_message_generated",
        details: `Generated LinkedIn ${chosenType} for ${job.title} at ${job.company || "Unknown"}`,
      },
    });

    logger.info("Generated LinkedIn message", {
      route: "/api/generate/linkedin-message",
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
    return handleApiError(error, "Failed to generate LinkedIn outreach", {
      route: "/api/generate/linkedin-message",
      userId: userId ?? undefined,
    });
  }
}
