import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { parseJsonSafely } from "@/lib/ai";
import {
  generateResumeUpdates,
  normalizeDetailedResumeUpdates,
  streamResumeUpdates,
  type DetailedResumeUpdates,
} from "@/lib/ai-tools";
import { generateResumeUpdatesSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const requestSchema = generateResumeUpdatesSchema.extend({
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
      keyPrefix: "ai:resume-updates",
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
      select: { id: true, userId: true, title: true, description: true },
    });
    if (!job || job.userId !== userId) {
      return apiError("Job not found", 404);
    }

    const activeUserId = userId;
    const chosenTone = tone || "professional";

    if (wantsStream) {
      const result = streamResumeUpdates(
        profile.resumeText,
        job.description || "",
        job.title,
        chosenTone,
        async (text) => {
          if (!text.trim()) return;
          const parsed = parseJsonSafely<Partial<DetailedResumeUpdates>>(text, {
            atsScoreForJob: 65,
            missingSkills: [],
            bulletUpgrades: [],
            newPointsToAdd: [],
          });
          const normalized = normalizeDetailedResumeUpdates(parsed);
          await prisma.generatedContent.create({
            data: {
              userId: activeUserId,
              jobId,
              type: "resume_updates",
              content: JSON.stringify(normalized),
            },
          });
          await prisma.activityLog.create({
            data: {
              userId: activeUserId,
              action: "resume_updates_generated",
              details: `Generated resume update suggestions for ${job.title}`,
            },
          });
        },
      );

      logger.info("Streaming resume updates generation", {
        route: "/api/generate/resume-updates",
        userId: activeUserId,
        jobId,
      });

      return result.toTextStreamResponse({
        headers: rateLimitHeaders(rl),
      });
    }

    const result = await generateResumeUpdates(
      profile.resumeText,
      job.description || "",
      job.title,
      chosenTone,
    );

    const saved = await prisma.generatedContent.create({
      data: {
        userId,
        jobId,
        type: "resume_updates",
        content: JSON.stringify(result),
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: "resume_updates_generated",
        details: `Generated resume update suggestions for ${job.title}`,
      },
    });

    logger.info("Generated resume updates", {
      route: "/api/generate/resume-updates",
      userId,
      jobId,
    });

    return apiSuccess(
      {
        id: saved.id,
        type: saved.type,
        content: saved.content,
        createdAt: saved.createdAt,
        ...result,
      },
      201,
      { headers: rateLimitHeaders(rl) },
    );
  } catch (error) {
    return handleApiError(error, "Failed to generate resume updates", {
      route: "/api/generate/resume-updates",
      userId: userId ?? undefined,
    });
  }
}
