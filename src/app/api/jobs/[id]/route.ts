import { Prisma } from "@prisma/client";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { updateJobSchema, patchBookmarkSchema } from "@/lib/validations";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }
    const { id } = await params;

    const [job, generatedContents] = await Promise.all([
      prisma.job.findUnique({
        where: { id },
        include: {
          applications: {
            where: { userId },
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      prisma.generatedContent.findMany({
        where: { userId, jobId: id },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    // IDOR check: ensure the record exists and belongs to the authenticated user
    if (!job || job.userId !== userId) {
      return apiError("Job not found", 404);
    }

    return apiSuccess({
      ...job,
      generatedContents,
    });
  } catch (error) {
    return handleApiError(error, "Failed to fetch job", {
      route: "/api/jobs/[id]",
    });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }
    const { id } = await params;

    const existing = await prisma.job.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing || existing.userId !== userId) {
      return apiError("Job not found", 404);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON body", 400);
    }
    const validatedData = updateJobSchema.parse(body);

    const updateData: Prisma.JobUpdateInput = {};
    if (validatedData.title !== undefined) updateData.title = validatedData.title;
    if (validatedData.company !== undefined) updateData.company = validatedData.company;
    if (validatedData.location !== undefined) updateData.location = validatedData.location;
    if (validatedData.salary !== undefined) updateData.salary = validatedData.salary;
    if (validatedData.jobType !== undefined) updateData.jobType = validatedData.jobType;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.requirements !== undefined) updateData.requirements = validatedData.requirements;
    if (validatedData.sourceUrl !== undefined) updateData.sourceUrl = validatedData.sourceUrl;
    if (validatedData.isBookmarked !== undefined) updateData.isBookmarked = validatedData.isBookmarked;
    if (validatedData.matchScore !== undefined) updateData.matchScore = validatedData.matchScore;

    const job = await prisma.job.update({
      where: { id },
      data: updateData,
    });

    return apiSuccess(job);
  } catch (error) {
    return handleApiError(error, "Failed to update job", {
      route: "/api/jobs/[id]",
    });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }
    const { id } = await params;

    const existing = await prisma.job.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing || existing.userId !== userId) {
      return apiError("Job not found", 404);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON body", 400);
    }
    const validatedData = patchBookmarkSchema.parse(body);

    const job = await prisma.job.update({
      where: { id },
      data: { isBookmarked: validatedData.isBookmarked },
    });

    return apiSuccess(job);
  } catch (error) {
    return handleApiError(error, "Failed to toggle bookmark", {
      route: "/api/jobs/[id]",
    });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }
    const { id } = await params;

    const existing = await prisma.job.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing || existing.userId !== userId) {
      return apiError("Job not found", 404);
    }

    await prisma.job.delete({ where: { id } });

    return apiSuccess({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete job", {
      route: "/api/jobs/[id]",
    });
  }
}
