import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";

async function sendTelegramMessage(chatId: string | number, text: string) {
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
      }),
    });
  } catch (err) {
    console.error("Failed to send Telegram message:", err);
  }
}

export async function POST(request: Request) {
  try {
    const update = await request.json();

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
        include: { user: { select: { name: true, email: true } } },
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
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: false, error: "Internal error" }, { status: 500 });
  }
}
