import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { fetchWithRetry } from "@/lib/retry";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";

const telegramUpdateSchema = z.object({
  message: z
    .object({
      chat: z.object({
        id: z.union([z.number(), z.string()]),
      }),
      text: z.string().max(1000).optional(),
    })
    .optional(),
});

function verifyTelegramSecret(request: Request): boolean {
  const configuredSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!configuredSecret) return true; // Only enforce when configured
  const provided = request.headers.get("x-telegram-bot-api-secret-token");
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(configuredSecret);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function sendTelegramMessage(chatId: string | number, text: string) {
  if (!TELEGRAM_BOT_TOKEN) return;
  try {
    await fetchWithRetry(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "Markdown",
        }),
      },
      { maxAttempts: 2, timeoutMs: 5000 }
    );
  } catch (err) {
    logger.error("Failed to send Telegram message", err, {
      route: "/api/webhooks/telegram",
    });
  }
}

export async function POST(request: Request) {
  try {
    if (!verifyTelegramSecret(request)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const rl = await checkRateLimit(request, { preset: "api", keyPrefix: "webhook-telegram" });
    if (!rl.success) {
      return NextResponse.json(
        { ok: false, error: "Rate limit exceeded" },
        { status: 429, headers: rateLimitHeaders(rl) }
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = telegramUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ ok: true });
    }

    const update = parsed.data;
    if (!update.message || !update.message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = update.message.chat.id;
    const text = update.message.text.trim();

    // 1. Handle /start <userId> deep link
    if (text.startsWith("/start")) {
      const parts = text.split(" ");
      const userId = parts[1]?.trim();

      if (!userId) {
        await sendTelegramMessage(
          chatId,
          "👋 *Welcome to paniund Job Radar!*\n\nTo link your account, please click the *'Connect Telegram'* button in your paniund.com profile settings."
        );
        return NextResponse.json({ ok: true });
      }

      // Verify user profile exists
      const profile = await prisma.profile.findUnique({
        where: { userId },
        select: {
          id: true,
          user: { select: { name: true } },
        },
      });

      if (!profile) {
        await sendTelegramMessage(
          chatId,
          "⚠️ *User profile not found.*\nPlease log in to paniund.com and try connecting again from your profile."
        );
        return NextResponse.json({ ok: true });
      }

      // Link telegramChatId to profile
      await prisma.profile.update({
        where: { userId },
        data: {
          telegramChatId: String(chatId),
          radarEnabled: true,
        },
      });

      const name = profile.user?.name || "Job Seeker";
      await sendTelegramMessage(
        chatId,
        `🎯 *Welcome to paniund, ${name}!* 🎯\n\n` +
          `Your Telegram account has been linked successfully!\n\n` +
          `Every morning at *8:00 AM*, you will receive verified, active job openings tailored to your target role and location.\n\n` +
          `_You can manage or pause alerts anytime from your dashboard._`
      );

      return NextResponse.json({ ok: true });
    }

    // 2. Handle /stop command
    if (text === "/stop") {
      await prisma.profile.updateMany({
        where: { telegramChatId: String(chatId) },
        data: { radarEnabled: false },
      });

      await sendTelegramMessage(
        chatId,
        "⏸️ *Daily Job Radar paused.*\nYou won't receive daily notifications. Re-enable anytime from your paniund.com settings."
      );
      return NextResponse.json({ ok: true });
    }

    // 3. Fallback help message
    await sendTelegramMessage(
      chatId,
      "ℹ️ *paniund Job Radar Bot*\n\n" +
        "• `/start <userId>` - Link your account\n" +
        "• `/stop` - Pause daily alerts\n\n" +
        "Visit [paniund.com](https://www.paniund.com) to update your resume and target roles."
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("Telegram webhook error", error, { route: "/api/webhooks/telegram" });
    return NextResponse.json({ ok: false, error: "Internal error" }, { status: 500 });
  }
}
