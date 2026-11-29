import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

function safeJsonParse<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function secretsMatch(provided: string | null, configured: string | undefined): boolean {
  if (!provided || !configured) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * GET /api/internal/radar/users
 * Returns list of all candidates who have connected Telegram and enabled radar alerts.
 * Protected strictly by X-Webhook-Secret (configured in env) or authenticated admin session.
 */
export async function GET(request: Request) {
  try {
    const authSecret = request.headers.get("x-webhook-secret");
    const configuredSecret = process.env.N8N_WEBHOOK_SECRET;

    const hasValidSecret = secretsMatch(authSecret, configuredSecret);
    const admin = hasValidSecret ? null : await getAdminSession();

    if (!hasValidSecret && !admin) {
      return apiError("Unauthorized: Valid internal secret or admin privileges required", 401);
    }

    // Fetch all profiles with telegramChatId and radarEnabled using targeted select
    const profiles = await prisma.profile.findMany({
      where: {
        telegramChatId: { not: null },
        radarEnabled: true,
      },
      select: {
        userId: true,
        targetRoles: true,
        preferences: true,
        experience: true,
        location: true,
        telegramChatId: true,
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
          ? String(preferences.locations[0])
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
    return handleApiError(error, "Failed to fetch active radar users", {
      route: "/api/internal/radar/users",
    });
  }
}
