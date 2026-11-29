import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { generateCoverLetter, streamCoverLetter } from "@/lib/ai-tools";
import { generateCoverLetterSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const requestSchema = generateCoverLetterSchema.extend({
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
      keyPrefix: "ai:cover-letter",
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
    const { jobId, tone, stream } = requestSchema.parse(body);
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
      select: { id: true, userId: true, title: true, company: true, description: true },
    });
    if (!job || job.userId !== userId) {
      return apiError("Job not found", 404);
    }

    const activeUserId = userId;
    const companyName = job.company || "the company";
    const chosenTone = tone || "professional";

    if (wantsStream) {
      const result = streamCoverLetter(
        profile.resumeText,
        job.description || "",
        job.title,
        companyName,
        chosenTone,
        async (text) => {
          if (!text.trim()) return;
          await prisma.generatedContent.create({
            data: {
              userId: activeUserId,
              jobId,
              type: "cover_letter",
              content: text,
            },
          });
          await prisma.activityLog.create({
            data: {
              userId: activeUserId,
              action: "cover_letter_generated",
              details: `Generated cover letter for ${job.title} at ${job.company || "Unknown"}`,
            },
          });
        },
      );

      logger.info("Streaming cover letter generation", {
        route: "/api/generate/cover-letter",
        userId: activeUserId,
        jobId,
      });

      return result.toTextStreamResponse({
        headers: rateLimitHeaders(rl),
      });
    }

    const content = await generateCoverLetter(
      profile.resumeText,
      job.description || "",
      job.title,
      companyName,
      chosenTone,
    );

    const saved = await prisma.generatedContent.create({
      data: {
        userId,
        jobId,
        type: "cover_letter",
        content,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: "cover_letter_generated",
        details: `Generated cover letter for ${job.title} at ${job.company || "Unknown"}`,
      },
    });

    logger.info("Generated cover letter", {
      route: "/api/generate/cover-letter",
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
    return handleApiError(error, "Failed to generate cover letter", {
      route: "/api/generate/cover-letter",
      userId: userId ?? undefined,
    });
  }
}
