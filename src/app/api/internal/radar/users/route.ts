import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

function safeJsonParse<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

/**
 * GET /api/internal/radar/users
 * Returns list of all candidates who have connected Telegram and enabled radar alerts.
 * Protected by X-Webhook-Secret or authenticated admin/user token.
 */
export async function GET(request: Request) {
  try {
    const authSecret = request.headers.get("x-webhook-secret");
    const configuredSecret = process.env.N8N_WEBHOOK_SECRET || "your_custom_webhook_secret_here";

    const userId = await getAuthenticatedUserId(request);

    // Allow if valid secret OR authenticated user
    if (!userId && (!authSecret || authSecret !== configuredSecret)) {
      return apiError("Unauthorized: Missing or invalid credentials", 401);
    }

    // Fetch all profiles with telegramChatId and radarEnabled
    const profiles = await prisma.profile.findMany({
      where: {
        telegramChatId: { not: null },
        radarEnabled: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            apiToken: true,
          },
        },
      },
    });

    const activeUsers = profiles.map((p) => {
      const targetRoles = safeJsonParse<string[]>(p.targetRoles, []);
      const preferences = safeJsonParse<Record<string, unknown>>(p.preferences, {});
      const experience = safeJsonParse<Array<{ title?: string; location?: string }>>(p.experience, []);

      const role =
        targetRoles[0] ||
        experience[0]?.title ||
        "Software Engineer";

      const location =
        (Array.isArray(preferences.locations) && preferences.locations.length > 0
          ? preferences.locations[0]
          : null) ||
        p.location ||
        experience[0]?.location ||
        "Remote";

      return {
        userId: p.userId,
        name: p.user?.name || "Job Seeker",
        email: p.user?.email || "",
        apiToken: p.user?.apiToken || null,
        role,
        location,
        telegramChatId: p.telegramChatId,
      };
    });

    return apiSuccess({
      count: activeUsers.length,
      users: activeUsers,
    });
  } catch (error) {
    return handleApiError(error, "Failed to fetch active radar users");
  }
}
