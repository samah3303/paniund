import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { createJobSchema } from "@/lib/validations";
import { autoPopulateJobsForUser } from "@/lib/job-matcher";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

const jobsQuerySchema = z.object({
  bookmarked: z.enum(["true", "false"]).optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
});

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }
    const { searchParams } = new URL(request.url);
    const { bookmarked, sort } = jobsQuerySchema.parse({
      bookmarked: searchParams.get("bookmarked") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
    });

    const where: { userId: string; isBookmarked?: boolean } = { userId };
    if (bookmarked === "true") {
      where.isBookmarked = true;
    }

    let jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: sort === "oldest" ? "asc" : "desc" },
      include: {
        _count: { select: { applications: true } },
        applications: {
          select: { id: true, status: true, appliedAt: true },
        },
      },
    });

    // If candidate has no jobs listed yet and is requesting all jobs,
    // auto-fetch matching jobs based on their extracted resume location & role
    if (jobs.length === 0 && bookmarked !== "true") {
      const populated = await autoPopulateJobsForUser(userId, { maxJobs: 5 });
      if (populated.length > 0) {
        jobs = await prisma.job.findMany({
          where,
          orderBy: { createdAt: "desc" },
          include: {
            _count: { select: { applications: true } },
            applications: {
              select: { id: true, status: true, appliedAt: true },
            },
          },
        });
      }
    }

    return apiSuccess(jobs);
  } catch (error) {
    return handleApiError(error, "Failed to fetch jobs", {
      route: "/api/jobs",
    });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return apiError("Unauthorized", 401);
    }
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON body", 400);
    }

    // Strict schema validation & sanitization via Zod
    const validatedData = createJobSchema.parse(body);

    const job = await prisma.job.create({
      data: {
        userId,
        title: validatedData.title,
        company: validatedData.company ?? null,
        location: validatedData.location ?? null,
        salary: validatedData.salary ?? null,
        jobType: validatedData.jobType ?? null,
        description: validatedData.description ?? null,
        requirements: validatedData.requirements ?? null,
        sourceUrl: validatedData.sourceUrl ?? null,
        source: validatedData.source ?? "manual",
        matchScore: validatedData.matchScore ?? null,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: "job_added",
        details: `Added job: ${validatedData.title} at ${validatedData.company || "Unknown"}`,
      },
    });

    return apiSuccess(job, 201);
  } catch (error) {
    return handleApiError(error, "Failed to create job", {
      route: "/api/jobs",
    });
  }
}
