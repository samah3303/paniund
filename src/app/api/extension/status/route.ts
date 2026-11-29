import { NextResponse } from "next/server";
import { getAuthenticatedUser, CORS_HEADERS } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function GET(request: Request) {
  try {
    const authUser = await getAuthenticatedUser(request);

    if (!authUser) {
      return NextResponse.json(
        {
          authenticated: false,
          message: "Not authenticated with paniund.",
        },
        {
          status: 401,
          headers: CORS_HEADERS,
        }
      );
    }

    // Get count of tracked jobs
    const jobCount = await prisma.job.count({
      where: { userId: authUser.id },
    });

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: authUser.id,
          email: authUser.email || null,
          name: authUser.name || null,
        },
        jobCount,
      },
      {
        headers: CORS_HEADERS,
      }
    );
  } catch (error) {
    logger.error("Extension status error", error, { route: "/api/extension/status" });
    return NextResponse.json(
      { authenticated: false, error: "Server error" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}
