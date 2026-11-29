import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signJwt } from "@/lib/jwt";
import { registerSchema } from "@/lib/validations";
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
    const rl = await checkRateLimit(request, { preset: "auth", keyPrefix: "mobile-register" });
    if (!rl.success) {
      return apiError(
        "Too many registration attempts. Please try again later.",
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

    const { email, password, name } = registerSchema.parse(rawBody);

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return apiError("An account with this email already exists", 409, undefined, undefined, {
        headers: CORS_HEADERS,
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name || null,
        role: "user",
        profile: {
          create: {},
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    try {
      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: "account_created",
          details: "Account registered via mobile app",
        },
      });
    } catch (logErr) {
      logger.warn("Failed to create activity log for mobile register", {
        route: "/api/auth/mobile/register",
        userId: user.id,
        error: logErr instanceof Error ? logErr.message : String(logErr),
      });
    }

    const token = signJwt({
      userId: user.id,
      email: user.email,
      role: user.role || "user",
    });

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
      201,
      { headers: CORS_HEADERS }
    );
  } catch (error) {
    return handleApiError(error, "Failed to create account", {
      route: "/api/auth/mobile/register",
    });
  }
}
