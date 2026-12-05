import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { adminUserUpdateSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return apiError("Unauthorized. Admin privileges required.", 403);
  }

  const { id } = await params;

  try {
    const [user, aiAgg, aiLogs] = await Promise.all([
      prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isSuspended: true,
          dailyTokenLimit: true,
          createdAt: true,
          updatedAt: true,
          profile: {
            select: {
              phone: true,
              location: true,
              targetRoles: true,
              jobType: true,
              linkedinUrl: true,
              portfolioUrl: true,
              githubUrl: true,
              skills: true,
              summary: true,
              resumeFileName: true,
              atsScore: true,
              radarEnabled: true,
              onboardingDone: true,
            },
          },
          jobs: {
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              title: true,
              company: true,
              source: true,
              matchScore: true,
              createdAt: true,
            },
          },
          applications: {
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              status: true,
              createdAt: true,
              job: { select: { title: true, company: true } },
            },
          },
          _count: {
            select: { jobs: true, applications: true, activityLogs: true },
          },
        },
      }),
      prisma.aiUsageLog.aggregate({
        where: { userId: id },
        _count: { _all: true },
        _sum: { promptTokens: true, completionTokens: true, totalTokens: true, costUsd: true },
      }),
      prisma.aiUsageLog.findMany({
        where: { userId: id },
        take: 50,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    if (!user) {
      return apiError("Candidate profile not found.", 404);
    }

    return apiSuccess({
      user,
      aiSummary: {
        totalRequests: aiAgg._count._all,
        promptTokens: aiAgg._sum.promptTokens ?? 0,
        completionTokens: aiAgg._sum.completionTokens ?? 0,
        totalTokens: aiAgg._sum.totalTokens ?? 0,
        totalCostUsd: Number((aiAgg._sum.costUsd ?? 0).toFixed(4)),
      },
      aiLogs,
    });
  } catch (error) {
    return handleApiError(error, "Failed to load user profile", {
      route: "/api/admin/users/[id]",
      userId: admin.user.id,
    });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return apiError("Unauthorized. Admin privileges required.", 403);
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const { role } = adminUserUpdateSchema.partial().parse(body);
    const isSuspended = typeof body.isSuspended === "boolean" ? body.isSuspended : undefined;
    const dailyTokenLimit =
      body.dailyTokenLimit === null
        ? null
        : typeof body.dailyTokenLimit === "number" && body.dailyTokenLimit >= 0
          ? Math.floor(body.dailyTokenLimit)
          : undefined;

    // Prevent admin self-lockout: Admin cannot demote their own account to "user"
    if (admin.user.id === id && role && role !== "admin") {
      return apiError("Security policy: You cannot demote your own admin account.", 400);
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return apiError("Candidate profile not found.", 404);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        role: role || undefined,
        isSuspended,
        dailyTokenLimit,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isSuspended: true,
        dailyTokenLimit: true,
        updatedAt: true,
      },
    });

    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error, "Failed to update user", {
      route: "/api/admin/users/[id]",
      userId: admin.user.id,
    });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return apiError("Unauthorized. Admin privileges required.", 403);
  }

  const { id } = await params;

  try {
    // Prevent admin from deleting their own account
    if (admin.user.id === id) {
      return apiError("Security policy: You cannot delete your own admin account.", 400);
    }

    const candidate = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!candidate) {
      return apiError("Candidate profile not found.", 404);
    }

    // Cascade delete user and all associated records (profile, jobs, applications, logs)
    await prisma.user.delete({
      where: { id },
    });

    // Log admin activity
    await prisma.activityLog.create({
      data: {
        userId: admin.user.id,
        action: "admin_candidate_deleted",
        details: `Deleted candidate profile: ${candidate.name || candidate.email} (${candidate.email})`,
      },
    });

    return apiSuccess({
      success: true,
      deletedId: id,
      deletedEmail: candidate.email,
    });
  } catch (error) {
    return handleApiError(error, "Failed to delete candidate profile");
  }
}
