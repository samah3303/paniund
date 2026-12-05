import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export interface LogAiUsageInput {
  userId: string;
  feature: string;
  provider?: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  latencyMs?: number;
  status?: "success" | "error";
  errorMessage?: string | null;
}

export interface QuotaCheckResult {
  allowed: boolean;
  reason?: string;
  statusCode?: 403 | 429;
  usedToday?: number;
  limit?: number;
}

/**
 * Calculates estimated USD cost for DeepSeek (and fallback) models.
 * DeepSeek V3 (deepseek-chat): $0.27 / 1M input tokens, $1.10 / 1M output tokens
 * DeepSeek R1 (deepseek-reasoner): $0.55 / 1M input tokens, $2.19 / 1M output tokens
 */
export function calculateAiCostUsd(
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  const m = (model || "").toLowerCase();
  let inputPer1M = 0.27;
  let outputPer1M = 1.1;

  if (m.includes("reasoner") || m.includes("r1")) {
    inputPer1M = 0.55;
    outputPer1M = 2.19;
  } else if (m.includes("gemini")) {
    inputPer1M = 0.1;
    outputPer1M = 0.4;
  } else if (m.includes("llama") || m.includes("groq")) {
    inputPer1M = 0.59;
    outputPer1M = 0.79;
  }

  const cost =
    (Math.max(0, promptTokens) / 1_000_000) * inputPer1M +
    (Math.max(0, completionTokens) / 1_000_000) * outputPer1M;

  return Number(cost.toFixed(6));
}

/**
 * Checks if a user is suspended or has exceeded their daily AI token quota.
 */
export async function checkUserAiQuota(userId: string): Promise<QuotaCheckResult> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isSuspended: true, dailyTokenLimit: true },
    });

    if (!user) {
      return { allowed: false, reason: "User not found", statusCode: 403 };
    }

    if (user.isSuspended) {
      return {
        allowed: false,
        reason: "Your account is currently suspended. Please contact support.",
        statusCode: 403,
      };
    }

    const defaultLimit = Number(process.env.DEFAULT_DAILY_TOKEN_LIMIT || "0");
    const limit = user.dailyTokenLimit ?? (defaultLimit > 0 ? defaultLimit : null);

    if (!limit || limit <= 0) {
      return { allowed: true };
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const agg = await prisma.aiUsageLog.aggregate({
      where: {
        userId,
        createdAt: { gte: startOfDay },
        status: "success",
      },
      _sum: { totalTokens: true },
    });

    const usedToday = agg._sum.totalTokens ?? 0;
    if (usedToday >= limit) {
      return {
        allowed: false,
        reason: `Daily AI token quota exceeded (${usedToday.toLocaleString()} / ${limit.toLocaleString()} tokens).`,
        statusCode: 429,
        usedToday,
        limit,
      };
    }

    return { allowed: true, usedToday, limit };
  } catch (err) {
    logger.warn("Quota check failed, allowing request", {
      userId,
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    return { allowed: true };
  }
}

/**
 * Logs an AI request to AiUsageLog. Non-throwing so logging never breaks user requests.
 */
export async function logAiUsage(input: LogAiUsageInput): Promise<void> {
  try {
    const promptTokens = input.promptTokens ?? 0;
    const completionTokens = input.completionTokens ?? 0;
    const totalTokens = input.totalTokens ?? promptTokens + completionTokens;
    const costUsd = calculateAiCostUsd(input.model, promptTokens, completionTokens);

    await prisma.aiUsageLog.create({
      data: {
        userId: input.userId,
        feature: input.feature,
        provider: input.provider ?? "deepseek",
        model: input.model,
        promptTokens,
        completionTokens,
        totalTokens,
        costUsd,
        latencyMs: Math.max(0, Math.round(input.latencyMs ?? 0)),
        status: input.status ?? "success",
        errorMessage: input.errorMessage ?? null,
      },
    });
  } catch (err) {
    logger.warn("Failed to log AI usage", {
      feature: input.feature,
      userId: input.userId,
      errorMessage: err instanceof Error ? err.message : String(err),
    });
  }
}
