export interface ApiErrorShape {
  code?: string;
  message?: string;
  details?: unknown;
}

export interface ApiEnvelope<T = unknown> {
  success?: boolean;
  data?: T;
  error?: ApiErrorShape | string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Unwraps standardized `{ success: true, data }` API responses while remaining
 * compatible with endpoints that return raw JSON payloads.
 */
export function unwrapApiData<T>(payload: unknown): T {
  if (isRecord(payload) && payload.success === true && "data" in payload) {
    return payload.data as T;
  }
  return payload as T;
}

/**
 * Extracts a human-readable error message from `{ success: false, error: { message } }`,
 * `{ error: string }`, or falls back to `fallback`.
 */
export function getApiErrorMessage(payload: unknown, fallback: string): string {
  if (!isRecord(payload)) return fallback;

  if (typeof payload.error === "string" && payload.error.trim().length > 0) {
    return payload.error;
  }

  if (isRecord(payload.error) && typeof payload.error.message === "string" && payload.error.message.trim().length > 0) {
    return payload.error.message;
  }

  if (typeof payload.message === "string" && payload.message.trim().length > 0) {
    return payload.message;
  }

  return fallback;
}
