import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signJwt } from "@/lib/jwt";
import { loginSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { CORS_HEADERS } from "@/lib/api-auth";
import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(request, { preset: "auth", keyPrefix: "mobile-login" });
    if (!rl.success) {
      return apiError(
        "Too many login attempts. Please try again later.",
        429,
        "RATE_LIMITED",
        undefined,
        { headers: { ...CORS_HEADERS, ...rateLimitHeaders(rl) } }
      );
    }

    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return apiError("Invalid JSON body", 400, undefined, undefined, { headers: CORS_HEADERS });
    }

    const { email, password } = loginSchema.parse(rawBody);

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        passwordHash: true,
      },
    });

    if (!user || !user.passwordHash) {
      return apiError("Invalid email or password", 401, undefined, undefined, { headers: CORS_HEADERS });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return apiError("Invalid email or password", 401, undefined, undefined, { headers: CORS_HEADERS });
    }

    const token = signJwt({
      userId: user.id,
      email: user.email,
      role: user.role || "user",
    });

    try {
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: "mobile_login",
          details: "Candidate logged in via mobile app",
        },
      });
    } catch (logErr) {
      logger.warn("Failed to create activity log for mobile login", {
        route: "/api/auth/mobile/login",
        userId: user.id,
        error: logErr instanceof Error ? logErr.message : String(logErr),
      });
    }

    return apiSuccess(
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role || "user",
        },
      },
      200,
      { headers: CORS_HEADERS }
    );
  } catch (error) {
    return handleApiError(error, "Failed to authenticate", {
      route: "/api/auth/mobile/login",
    });
  }
}
