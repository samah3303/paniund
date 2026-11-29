import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { logger } from "@/lib/logger";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
  }

  try {
    const [
      totalUsers,
      totalResumes,
      atsAgg,
      totalJobs,
      totalApplications,
      aiSearchesCount,
      jobSourceGroups,
      appStatusGroups,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.profile.count({
        where: {
          OR: [
            { resumeFileName: { not: null } },
            { resumeText: { not: null } },
          ],
        },
      }),
      prisma.profile.aggregate({
        _avg: { atsScore: true },
        where: { atsScore: { not: null } },
      }),
      prisma.job.count(),
      prisma.application.count(),
      prisma.activityLog.count({
        where: { action: "ai_job_search" },
      }),
      prisma.job.groupBy({
        by: ["source"],
        _count: { _all: true },
      }),
      prisma.application.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.user.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          profile: {
            select: {
              atsScore: true,
              location: true,
              targetRoles: true,
              resumeFileName: true,
            },
          },
          _count: {
            select: { jobs: true, applications: true },
          },
        },
      }),
    ]);

    // Platform distribution
    const platformBreakdown: Record<string, number> = {
      naukrigulf: 0,
      indeed: 0,
      linkedin: 0,
      greenhouse_lever: 0,
      manual: 0,
      other: 0,
    };

    for (const group of jobSourceGroups) {
      const src = (group.source || "").toLowerCase();
      const count = group._count._all;
      if (src.includes("naukri")) platformBreakdown.naukrigulf += count;
      else if (src.includes("indeed")) platformBreakdown.indeed += count;
      else if (src.includes("linkedin")) platformBreakdown.linkedin += count;
      else if (src.includes("greenhouse") || src.includes("lever")) platformBreakdown.greenhouse_lever += count;
      else if (src === "manual") platformBreakdown.manual += count;
      else platformBreakdown.other += count;
    }

    // Pipeline status distribution
    const statusDistribution: Record<string, number> = {
      wishlist: 0,
      applied: 0,
      screening: 0,
      interviewing: 0,
      offer: 0,
      rejected: 0,
      archived: 0,
    };

    for (const group of appStatusGroups) {
      const st = group.status || "wishlist";
      statusDistribution[st] = (statusDistribution[st] || 0) + group._count._all;
    }

    return NextResponse.json({
      metrics: {
        totalUsers,
        totalResumes,
        averageAtsScore: Math.round(atsAgg._avg.atsScore || 0),
        totalJobs,
        totalApplications,
        aiSearchesCount,
      },
      platformBreakdown,
      statusDistribution,
      recentUsers: recentUsers.map((u) => {
        let roles: string[] = [];
        try {
          if (u.profile?.targetRoles) roles = JSON.parse(u.profile.targetRoles);
        } catch {
          if (u.profile?.targetRoles) roles = [u.profile.targetRoles];
        }
        return {
          id: u.id,
          name: u.name || "Candidate",
          email: u.email,
          role: u.role,
          createdAt: u.createdAt,
          atsScore: u.profile?.atsScore ?? null,
          location: u.profile?.location ?? null,
          targetRole: roles[0] || null,
          resumeFileName: u.profile?.resumeFileName ?? null,
          jobsCount: u._count.jobs,
          applicationsCount: u._count.applications,
        };
      }),
    });
  } catch (error) {
    logger.error("Admin stats error", error, {
      route: "/api/admin/stats",
      userId: admin.user.id,
    });
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 });
  }
}
