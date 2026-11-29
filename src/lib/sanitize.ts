/**
 * Input sanitization utilities for preventing XSS, URL abuse, and LLM prompt injection.
 */

const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(?:all\s+|any\s+)?(?:previous|prior|above|system|developer)\s+(?:instructions?|prompts?|rules?|directives?)/gi,
  /disregard\s+(?:all\s+|any\s+)?(?:previous|prior|above|system|developer)\s+(?:instructions?|prompts?|rules?|directives?)/gi,
  /forget\s+(?:everything|all\s+(?:previous|prior)\s+(?:instructions?|context))/gi,
  /(?:^|\n)\s*(?:system|assistant|developer)\s*:\s*/gi,
  /<\|(?:im_start|im_end|system|endoftext|assistant|user)\|>/gi,
  /\[\/?(?:INST|SYS|SYSTEM)\]/gi,
  /###\s*(?:System|Instruction|Human|Assistant)\s*:/gi,
];

export function sanitizeText(val: unknown): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\b(?:javascript|vbscript|data:text\/html)\s*:/gi, "")
    .replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(CONTROL_CHARS_RE, "")
    .trim();
}

export function escapeHtml(val: unknown): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeUrl(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const trimmed = val.trim();
  if (trimmed.length > 2048) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeEmail(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(CONTROL_CHARS_RE, "").toLowerCase().trim();
}

export function sanitizePromptInput(val: unknown, maxLength = 15000): string {
  if (typeof val !== "string") return "";

  let cleaned = val
    .replace(CONTROL_CHARS_RE, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n");

  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, " [filtered] ");
  }

  cleaned = cleaned.trim();
  if (cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength);
  }
  return cleaned;
}

export function wrapUntrustedPromptData(
  label: string,
  content: unknown,
  maxLength = 15000
): string {
  const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40) || "data";
  const sanitized = sanitizePromptInput(content, maxLength)
    .replace(new RegExp(`</?untrusted_${safeLabel}>`, "gi"), "");

  return `<untrusted_${safeLabel}>\n${sanitized}\n</untrusted_${safeLabel}>`;
}
