import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { sendAccountSetupEmail, sendPasswordResetEmail } from "@/lib/email";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { sanitizeEmail } from "@/lib/sanitize";
import { logger } from "@/lib/logger";

const sendSetupLinkSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, {
      preset: "auth",
      keyPrefix: "send-setup-link",
    });
    if (!rl.success) {
      return apiError(
        "Too many requests. Please try again later.",
        429,
        "RATE_LIMITED",
        undefined,
        { headers: rateLimitHeaders(rl) }
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return apiError("Invalid request body", 400);
    }

    const parsed = sendSetupLinkSchema.parse(rawBody);
    const email = sanitizeEmail(parsed.email);

    let user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: { email },
        select: { id: true, passwordHash: true },
      });
    }

    await prisma.passwordResetToken.deleteMany({
      where: { email },
    });

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expiresAt,
      },
    });

    const baseUrl = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
    const setupUrl = `${baseUrl}/reset-password?token=${token}`;

    try {
      if (user.passwordHash) {
        await sendPasswordResetEmail({ to: email, resetUrl: setupUrl, expiresAt });
      } else {
        await sendAccountSetupEmail({ to: email, setupUrl, expiresAt });
      }
    } catch (emailErr) {
      logger.error("Error dispatching setup link email", emailErr, {
        route: "/api/auth/send-setup-link",
        userId: user.id,
      });
    }

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "setup_link_requested",
        details: "Account setup link generated",
      },
    });

    return apiSuccess({
      message: "Setup link sent! Check your inbox.",
      devSetupUrl: process.env.NODE_ENV !== "production" ? setupUrl : null,
    });
  } catch (error) {
    return handleApiError(error, "Failed to send setup link", {
      route: "/api/auth/send-setup-link",
    });
  }
}
