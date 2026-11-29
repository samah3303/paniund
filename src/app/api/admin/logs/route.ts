import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { logger } from "@/lib/logger";

const adminLogsQuerySchema = z.object({
  action: z.string().trim().min(1).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(40),
});

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const parsedQuery = adminLogsQuerySchema.safeParse({
      action: searchParams.get("action") || undefined,
      limit: searchParams.get("limit") || undefined,
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        { error: parsedQuery.error.issues[0]?.message || "Invalid query parameters" },
        { status: 400 }
      );
    }

    const { action, limit } = parsedQuery.data;

    const logs = await prisma.activityLog.findMany({
      where: action ? { action } : undefined,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        details: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      total: logs.length,
      logs: logs.map((l) => ({
        id: l.id,
        action: l.action,
        details: l.details,
        createdAt: l.createdAt,
        user: {
          id: l.user.id,
          name: l.user.name || "Candidate",
          email: l.user.email,
        },
      })),
    });
  } catch (error) {
    logger.error("Admin logs error", error, {
      route: "/api/admin/logs",
      userId: admin.user.id,
    });
    return NextResponse.json({ error: "Failed to load activity logs" }, { status: 500 });
  }
}
