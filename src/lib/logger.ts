/**
 * Structured contextual JSON logger with automatic redaction of PII,
 * credentials, tokens, and resume text.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  route?: string;
  action?: string;
  userId?: string;
  requestId?: string;
  [key: string]: unknown;
}

export interface Logger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, error?: unknown, context?: LogContext): void;
  child(context: LogContext): Logger;
}

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|authorization|cookie|apikey|api_key|jwt|credential|privatekey|private_key|resumetext|resume_text|rawtext|raw_text|extractedtext|coverletter|cover_letter|resumeupdates|resume_updates|ssn|creditcard|credit_card/i;

const PII_KEY_PATTERN = /^(email|phone|mobile|address|street|zip|postalcode)$/i;

const MAX_STRING_LENGTH = 500;
const MAX_ERROR_MESSAGE_LENGTH = 1000;

function scrubStringTokens(input: string, maxLength = MAX_STRING_LENGTH): string {
  let scrubbed = input
    // Redact Bearer tokens
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED]")
    // Redact JWTs (three base64url segments starting with eyJ)
    .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[REDACTED_JWT]")
    // Redact common API key prefixes (OpenAI sk-, Resend re_, internal pnd_)
    .replace(/\b(sk-|re_|pnd_)[A-Za-z0-9_-]{8,}\b/g, "$1[REDACTED]")
    // Redact inline email addresses
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]");

  if (scrubbed.length > maxLength) {
    scrubbed = `${scrubbed.slice(0, maxLength)}...[TRUNCATED len=${input.length}]`;
  }
  return scrubbed;
}

function serializeError(err: Error): Record<string, unknown> {
  return {
    name: err.name,
    message: scrubStringTokens(err.message, MAX_ERROR_MESSAGE_LENGTH),
    ...(err.stack
      ? { stack: scrubStringTokens(err.stack, 2500) }
      : {}),
  };
}

export function redactSensitiveData(
  value: unknown,
  seen: WeakSet<object> = new WeakSet()
): unknown {
  if (value === null || value === undefined) return value;

  if (typeof value === "string") {
    return scrubStringTokens(value);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (value instanceof Error) {
    return serializeError(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    if (seen.has(value)) return "[Circular]";
    seen.add(value);
    return value.slice(0, 50).map((item) => redactSensitiveData(item, seen));
  }

  if (typeof value === "object") {
    if (seen.has(value)) return "[Circular]";
    seen.add(value);

    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        result[key] = "[REDACTED]";
      } else if (PII_KEY_PATTERN.test(key)) {
        result[key] = "[REDACTED_PII]";
      } else {
        result[key] = redactSensitiveData(val, seen);
      }
    }
    return result;
  }

  return String(value);
}

function emitLog(
  level: LogLevel,
  message: string,
  baseContext: LogContext,
  context?: LogContext,
  err?: unknown
): void {
  const mergedContext: LogContext = { ...baseContext, ...context };
  const redactedContext = redactSensitiveData(mergedContext) as Record<string, unknown>;

  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    message: scrubStringTokens(message, MAX_ERROR_MESSAGE_LENGTH),
    ...redactedContext,
  };

  if (err !== undefined) {
    entry.error =
      err instanceof Error ? serializeError(err) : redactSensitiveData(err);
  }

  const serialized = JSON.stringify(entry);

  switch (level) {
    case "debug":
      if (process.env.NODE_ENV !== "production") {
        console.debug(serialized);
      }
      break;
    case "info":
      console.info(serialized);
      break;
    case "warn":
      console.warn(serialized);
      break;
    case "error":
      console.error(serialized);
      break;
  }
}

export function createLogger(baseContext: LogContext = {}): Logger {
  return {
    debug(message: string, context?: LogContext) {
      emitLog("debug", message, baseContext, context);
    },
    info(message: string, context?: LogContext) {
      emitLog("info", message, baseContext, context);
    },
    warn(message: string, context?: LogContext) {
      emitLog("warn", message, baseContext, context);
    },
    error(message: string, error?: unknown, context?: LogContext) {
      emitLog("error", message, baseContext, context, error);
    },
    child(context: LogContext) {
      return createLogger({ ...baseContext, ...context });
    },
  };
}

export const logger: Logger = createLogger();
