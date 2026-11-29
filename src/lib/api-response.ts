import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { logger, type LogContext } from "@/lib/logger";

/**
 * Standardized, typed API response utilities.
 */

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiErrorDetail;
}

const STATUS_ERROR_CODES: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  415: "UNSUPPORTED_MEDIA_TYPE",
  422: "VALIDATION_ERROR",
  429: "RATE_LIMITED",
  500: "INTERNAL_ERROR",
  502: "BAD_GATEWAY",
  503: "SERVICE_UNAVAILABLE",
  504: "GATEWAY_TIMEOUT",
};

function defaultCodeForStatus(status: number): string {
  return STATUS_ERROR_CODES[status] ?? (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR");
}

export function apiSuccess<T>(
  data: T,
  status = 200,
  init?: ResponseInit
): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    {
      status,
      ...init,
      headers: {
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        ...init?.headers,
      },
    }
  );
}

export function apiError(
  message: string,
  status = 400,
  codeOrDetails?: string | unknown,
  details?: unknown,
  init?: ResponseInit
): NextResponse<ApiResponse<never>> {
  const isExplicitCode = typeof codeOrDetails === "string" && codeOrDetails.length > 0;
  const code = isExplicitCode ? codeOrDetails : defaultCodeForStatus(status);
  const errorDetails = isExplicitCode ? details : codeOrDetails;

  const errorPayload: ApiErrorDetail = {
    code,
    message,
    ...(errorDetails !== undefined ? { details: errorDetails } : {}),
  };

  return NextResponse.json(
    {
      success: false,
      error: errorPayload,
    },
    {
      status,
      ...init,
      headers: {
        "Cache-Control": "private, no-cache, no-store, must-revalidate",
        ...init?.headers,
      },
    }
  );
}

export function handleApiError(
  error: unknown,
  fallbackMessage = "An unexpected error occurred",
  context?: LogContext
): NextResponse<ApiResponse<never>> {
  if (error instanceof ZodError) {
    const formattedErrors = error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return apiError(
      error.issues[0]?.message || "Validation failed",
      422,
      "VALIDATION_ERROR",
      formattedErrors
    );
  }

  logger.error(fallbackMessage, error, context);

  if (error instanceof Error) {
    const safeMessage =
      process.env.NODE_ENV !== "production" && error.message
        ? error.message
        : fallbackMessage;
    return apiError(safeMessage, 500, "INTERNAL_ERROR");
  }

  return apiError(fallbackMessage, 500, "INTERNAL_ERROR");
}
