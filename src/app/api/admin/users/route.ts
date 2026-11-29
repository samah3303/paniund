import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { logger } from "@/lib/logger";

const adminUsersQuerySchema = z.object({
  q: z.string().trim().max(100).default(""),
  role: z.enum(["all", "admin", "user"]).default("all"),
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
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        { error: parsedQuery.error.issues[0]?.message || "Invalid query parameters" },
        { status: 400 }
      );
    }

    const q = parsedQuery.data.q.toLowerCase();
    const roleFilter = parsedQuery.data.role;

    const users = await prisma.user.findMany({
      where: roleFilter !== "all" ? { role: roleFilter } : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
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
    });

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

        return {
          id: u.id,
          name: u.name || "Candidate",
          email: u.email,
          role: u.role,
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
        };
      });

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
