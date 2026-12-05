import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { logger } from "@/lib/logger";

const adminUsersQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  role: z.enum(["all", "admin", "user"]).default("all"),
  sort: z.enum(["newest", "cost_desc", "tokens_desc", "requests_desc"]).default("newest"),
});

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const parsedQuery = adminUsersQuerySchema.safeParse({
      q: searchParams.get("q") || undefined,
      role: searchParams.get("role") || undefined,
      sort: searchParams.get("sort") || undefined,
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        { error: parsedQuery.error.issues[0]?.message || "Invalid query parameters" },
        { status: 400 }
      );
    }

    const q = parsedQuery.data.q.toLowerCase();
    const roleFilter = parsedQuery.data.role;
    const sortBy = parsedQuery.data.sort;

    const [users, aiAggs] = await Promise.all([
      prisma.user.findMany({
        where: roleFilter !== "all" ? { role: roleFilter } : undefined,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isSuspended: true,
          dailyTokenLimit: true,
          createdAt: true,
          profile: {
            select: {
              phone: true,
              location: true,
              targetRoles: true,
              skills: true,
              atsScore: true,
              resumeFileName: true,
            },
          },
          _count: {
            select: {
              jobs: true,
              applications: true,
              activityLogs: true,
            },
          },
        },
      }),
      prisma.aiUsageLog.groupBy({
        by: ["userId"],
        _count: { _all: true },
        _sum: { totalTokens: true, costUsd: true },
      }),
    ]);

    const aiByUser = new Map(
      aiAggs.map((row) => [
        row.userId,
        {
          requests: row._count._all,
          tokens: row._sum.totalTokens ?? 0,
          costUsd: Number((row._sum.costUsd ?? 0).toFixed(4)),
        },
      ])
    );

    const filtered = users
      .filter((u) => {
        if (!q) return true;

        const nameMatch = (u.name || "").toLowerCase().includes(q);
        const emailMatch = u.email.toLowerCase().includes(q);
        const locMatch = (u.profile?.location || "").toLowerCase().includes(q);
        const roleMatch = (u.profile?.targetRoles || "").toLowerCase().includes(q);
        return nameMatch || emailMatch || locMatch || roleMatch;
      })
      .map((u) => {
        let roles: string[] = [];
        let skills: string[] = [];
        try {
          if (u.profile?.targetRoles) roles = JSON.parse(u.profile.targetRoles);
        } catch {
          if (u.profile?.targetRoles) roles = [u.profile.targetRoles];
        }
        try {
          if (u.profile?.skills) skills = JSON.parse(u.profile.skills);
        } catch {
          if (u.profile?.skills) skills = [u.profile.skills];
        }

        const ai = aiByUser.get(u.id) ?? { requests: 0, tokens: 0, costUsd: 0 };

        return {
          id: u.id,
          name: u.name || "Candidate",
          email: u.email,
          role: u.role,
          isSuspended: u.isSuspended,
          dailyTokenLimit: u.dailyTokenLimit,
          createdAt: u.createdAt,
          phone: u.profile?.phone || null,
          location: u.profile?.location || null,
          targetRoles: roles,
          skills: skills.slice(0, 6),
          atsScore: u.profile?.atsScore ?? null,
          resumeFileName: u.profile?.resumeFileName ?? null,
          jobsCount: u._count.jobs,
          applicationsCount: u._count.applications,
          activityCount: u._count.activityLogs,
          aiRequestsCount: ai.requests,
          aiTokensUsed: ai.tokens,
          aiCostUsd: ai.costUsd,
        };
      });

    if (sortBy === "cost_desc") {
      filtered.sort((a, b) => b.aiCostUsd - a.aiCostUsd);
    } else if (sortBy === "tokens_desc") {
      filtered.sort((a, b) => b.aiTokensUsed - a.aiTokensUsed);
    } else if (sortBy === "requests_desc") {
      filtered.sort((a, b) => b.aiRequestsCount - a.aiRequestsCount);
    }

    return NextResponse.json({
      total: filtered.length,
      users: filtered,
    });
  } catch (error) {
    logger.error("Admin users error", error, {
      route: "/api/admin/users",
      userId: admin.user.id,
    });
    return NextResponse.json({ error: "Failed to load candidates" }, { status: 500 });
  }
}
