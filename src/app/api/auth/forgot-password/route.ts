import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { sendPasswordResetEmail } from "@/lib/email";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, { preset: "auth", keyPrefix: "forgot-password" });
    if (!rl.success) {
      return apiError(
        "Too many password reset requests. Please try again later.",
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

    const { email } = forgotPasswordSchema.parse(rawBody);

    // Look up user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    let devResetUrl: string | null = null;

    if (user) {
      // 1. Invalidate any existing active tokens for this email
      await prisma.passwordResetToken.deleteMany({
        where: { email },
      });

      // 2. Generate cryptographically secure 64-character token
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour validity

      // 3. Store token in database
      await prisma.passwordResetToken.create({
        data: {
          email,
          token,
          expiresAt,
        },
      });

      // 4. Construct reset URL using trusted server config (prevent Origin header poisoning)
      const baseUrl = (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/$/, "");
      const resetUrl = `${baseUrl}/reset-password?token=${token}`;

      logger.info("Password reset token generated", {
        route: "/api/auth/forgot-password",
        userId: user.id,
      });

      // 5. Send the password reset email via Resend
      try {
        await sendPasswordResetEmail({
          to: email,
          resetUrl,
          expiresAt,
        });
      } catch (emailErr) {
        logger.error("Error dispatching reset email", emailErr, {
          route: "/api/auth/forgot-password",
          userId: user.id,
        });
      }

      // In development mode, surface the URL for seamless developer/testing flow
      if (process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
      }

      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: "password_reset_requested",
          details: "Password reset token generated",
        },
      });
    }

    // Always return success to protect against email enumeration / reconnaissance
    return apiSuccess({
      message:
        "If an account exists for this email address, password reset instructions have been sent.",
      devResetUrl,
    });
  } catch (error) {
    return handleApiError(error, "Failed to process password reset request", {
      route: "/api/auth/forgot-password",
    });
  }
}
