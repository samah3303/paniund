import { createHash } from "node:crypto";
import OpenAI from "openai";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { startObservation } from "@langfuse/tracing";
import { logger } from "@/lib/logger";
import { withRetry } from "@/lib/retry";
import { checkUserAiQuota, logAiUsage } from "@/lib/ai-usage";

interface AIProviderConfig {
  providerName: "groq" | "gemini" | "openrouter" | "deepseek";
  apiKey: string;
  baseURL: string;
  model: string;
}

interface CacheEntry {
  value: string;
  expiresAt: number;
}

const DEFAULT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_CACHE_ENTRIES = 200;
const DEFAULT_AI_TIMEOUT_MS = 30_000;

const _responseCache = new Map<string, CacheEntry>();
let _client: OpenAI | null = null;
let _aiSdkProvider: ReturnType<typeof createOpenAI> | null = null;
let _resolvedConfig: AIProviderConfig | null = null;
let _spanProcessor: LangfuseSpanProcessor | null | undefined = undefined;

/**
 * Initializes the OpenTelemetry LangfuseSpanProcessor once if env keys are configured.
 */
function ensureLangfuseOtel(): boolean {
  if (_spanProcessor !== undefined) {
    return _spanProcessor !== null;
  }

  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;

  if (!publicKey || !secretKey) {
    _spanProcessor = null;
    return false;
  }

  _spanProcessor = new LangfuseSpanProcessor({
    publicKey,
    secretKey,
    baseUrl: process.env.LANGFUSE_BASE_URL || "https://cloud.langfuse.com",
    exportMode: "immediate",
  });

  const provider = new NodeTracerProvider({
    spanProcessors: [_spanProcessor],
  });
  provider.register();

  return true;
}

/**
 * Flushes pending Langfuse OpenTelemetry spans if configured. Safe to call in any environment.
 */
export async function flushLangfuse(): Promise<void> {
  if (!_spanProcessor) return;
  try {
    await _spanProcessor.forceFlush();
  } catch (err) {
    logger.warn("Langfuse flush failed", {
      errorMessage: err instanceof Error ? err.message : String(err),
    });
  }
}

/**
 * Resolves the active AI provider configuration from environment variables.
 */
function resolveAIProviderConfig(): AIProviderConfig {
  if (_resolvedConfig) {
    return _resolvedConfig;
  }

  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const openrouterKey = process.env.OPENROUTER_API_KEY;
  const deepseekKey = process.env.DEEPSEEK_API_KEY;

  if (groqKey) {
    _resolvedConfig = {
      providerName: "groq",
      apiKey: groqKey,
      baseURL: "https://api.groq.com/openai/v1",
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    };
  } else if (geminiKey) {
    _resolvedConfig = {
      providerName: "gemini",
      apiKey: geminiKey,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    };
  } else if (openrouterKey) {
    _resolvedConfig = {
      providerName: "openrouter",
      apiKey: openrouterKey,
      baseURL: "https://openrouter.ai/api/v1",
      model:
        process.env.OPENROUTER_MODEL ||
        "deepseek/deepseek-r1-distill-llama-70b",
    };
  } else if (deepseekKey) {
    _resolvedConfig = {
      providerName: "deepseek",
      apiKey: deepseekKey,
      baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
      model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
    };
  } else {
    throw new Error("No AI API key configured");
  }

  return _resolvedConfig;
}

/**
 * Returns a singleton OpenAI-compatible SDK client.
 */
export function getAI(): OpenAI {
  if (!_client) {
    const config = resolveAIProviderConfig();
    _client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });
  }
  return _client;
}

/**
 * Returns a singleton Vercel AI SDK OpenAI-compatible provider for streaming.
 */
export function getAISDKProvider(): ReturnType<typeof createOpenAI> {
  if (!_aiSdkProvider) {
    const config = resolveAIProviderConfig();
    _aiSdkProvider = createOpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
      compatibility: "compatible",
    });
  }
  return _aiSdkProvider;
}

/**
 * Returns the active model identifier.
 */
export function getModelName(): string {
  return resolveAIProviderConfig().model;
}

/**
 * Computes a deterministic SHA-256 cache key from arbitrary string parts.
 */
export function computePromptHash(...parts: string[]): string {
  const hash = createHash("sha256");
  for (const part of parts) {
    hash.update(part);
    hash.update("\0");
  }
  return hash.digest("hex");
}

function getCachedResponse(key: string): string | null {
  const entry = _responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    _responseCache.delete(key);
    return null;
  }
  // Refresh LRU insertion order
  _responseCache.delete(key);
  _responseCache.set(key, entry);
  return entry.value;
}

function setCachedResponse(key: string, value: string, ttlMs: number): void {
  if (_responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = _responseCache.keys().next().value;
    if (oldestKey !== undefined) {
      _responseCache.delete(oldestKey);
    }
  }
  _responseCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

/**
 * Clears the in-memory AI response cache (useful for tests or forced refreshes).
 */
export function clearAICache(): void {
  _responseCache.clear();
}

export function extractJson(content: string): string {
  let s = content.trim();
  const m = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (m) s = m[1].trim();
  return s;
}

export function parseJsonSafely<T = unknown>(content: string, fallback?: T): T {
  const s = extractJson(content);
  try {
    return JSON.parse(s) as T;
  } catch {
    // Try repairing truncated JSON
    let repaired = s.replace(/,\s*([}\]])/g, "$1").replace(/,\s*$/, "");
    let inStr = false;
    let escaped = false;
    const stack: string[] = [];
    for (let i = 0; i < repaired.length; i++) {
      const c = repaired[i];
      if (inStr) {
        if (c === "\\" && !escaped) escaped = true;
        else if (c === '"' && !escaped) inStr = false;
        else escaped = false;
      } else {
        if (c === '"') inStr = true;
        else if (c === "{" || c === "[") stack.push(c === "{" ? "}" : "]");
        else if (
          (c === "}" || c === "]") &&
          stack.length &&
          stack[stack.length - 1] === c
        ) {
          stack.pop();
        }
      }
    }
    if (inStr) repaired += '"';
    while (stack.length) repaired += stack.pop();
    try {
      return JSON.parse(repaired) as T;
    } catch {
      if (fallback !== undefined) return fallback;
      throw new Error("Failed to parse AI JSON response");
    }
  }
}

export interface AIChatOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  cacheKey?: string;
  cacheTtlMs?: number;
  skipCache?: boolean;
  userId?: string;
  feature?: string;
}

/**
 * Executes a non-streaming chat completion with bounded LRU caching,
 * explicit timeouts, and exponential-backoff retries.
 */
export async function aiChat(
  systemPrompt: string,
  userMessage: string,
  options?: AIChatOptions,
): Promise<string> {
  const config = resolveAIProviderConfig();
  const temperature = options?.temperature ?? 0.3;
  const maxTokens = options?.maxTokens ?? 4000;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;
  const cacheTtlMs = options?.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;

  if (options?.userId) {
    const quota = await checkUserAiQuota(options.userId);
    if (!quota.allowed) {
      const err = new Error(quota.reason || "AI quota exceeded") as Error & { status?: number };
      err.status = quota.statusCode ?? 429;
      throw err;
    }
  }

  const cacheKey =
    options?.cacheKey ??
    computePromptHash(
      config.providerName,
      config.model,
      String(temperature),
      String(maxTokens),
      systemPrompt,
      userMessage,
    );

  const lfEnabled = ensureLangfuseOtel();

  if (!options?.skipCache) {
    const cached = getCachedResponse(cacheKey);
    if (cached !== null) {
      logger.debug("AI cache hit", {
        provider: config.providerName,
        model: config.model,
      });
      if (lfEnabled) {
        const obs = startObservation(
          "ai-chat-cache-hit",
          {
            model: config.model,
            input: { systemPrompt, userMessage },
            output: cached,
            metadata: {
              provider: config.providerName,
              cacheHit: true,
              latencyMs: 0,
            },
          },
          { asType: "generation" },
        );
        obs.end();
        void flushLangfuse();
      }
      return cached;
    }
  }

  const client = getAI();
  const startedAt = Date.now();
  const generation = lfEnabled
    ? startObservation(
        options?.feature || "ai-chat",
        {
          model: config.model,
          input: { systemPrompt, userMessage },
          modelParameters: { temperature, maxTokens },
          metadata: {
            provider: config.providerName,
            cacheHit: false,
            ...(options?.userId ? { userId: options.userId } : {}),
          },
        },
        { asType: "generation" },
      )
    : null;

  let content = "";
  let usage: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | undefined;

  try {
    const result = await withRetry(
      async (signal) => {
        const resp = await client.chat.completions.create(
          {
            model: config.model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userMessage },
            ],
            temperature,
            max_tokens: maxTokens,
          },
          { signal },
        );
        return {
          text: resp.choices[0]?.message?.content || "",
          usage: resp.usage,
        };
      },
      {
        maxAttempts: 3,
        baseDelayMs: 600,
        maxDelayMs: 5000,
        timeoutMs,
        onRetry: (error, attempt, delayMs) => {
          logger.warn("AI chat request retrying", {
            provider: config.providerName,
            model: config.model,
            attempt,
            delayMs,
            errorMessage: error instanceof Error ? error.message : String(error),
          });
        },
      },
    );
    content = result.text;
    usage = result.usage;
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    generation
      ?.update({
        level: "ERROR",
        statusMessage: err instanceof Error ? err.message : String(err),
        metadata: {
          provider: config.providerName,
          cacheHit: false,
          latencyMs,
        },
      })
      .end();
    if (lfEnabled) {
      void flushLangfuse();
    }
    if (options?.userId) {
      await logAiUsage({
        userId: options.userId,
        feature: options.feature ?? "ai-chat",
        provider: config.providerName,
        model: config.model,
        latencyMs,
        status: "error",
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    }
    throw err;
  }

  const latencyMs = Date.now() - startedAt;

  if (options?.userId) {
    await logAiUsage({
      userId: options.userId,
      feature: options.feature ?? "ai-chat",
      provider: config.providerName,
      model: config.model,
      promptTokens: usage?.prompt_tokens ?? 0,
      completionTokens: usage?.completion_tokens ?? 0,
      totalTokens: usage?.total_tokens ?? 0,
      latencyMs,
      status: "success",
    });
  }

  generation
    ?.update({
      output: content,
      usageDetails: usage
        ? {
            input: usage.prompt_tokens ?? 0,
            output: usage.completion_tokens ?? 0,
            total: usage.total_tokens ?? 0,
          }
        : undefined,
      metadata: {
        provider: config.providerName,
        cacheHit: false,
        latencyMs,
      },
    })
    .end();
  if (lfEnabled) {
    void flushLangfuse();
  }

  logger.info("AI chat completed", {
    provider: config.providerName,
    model: config.model,
    durationMs: latencyMs,
    responseLength: content.length,
  });

  if (!options?.skipCache && content.length > 0) {
    const expectsJson = systemPrompt.toLowerCase().includes("json");
    let validToCache = true;
    if (expectsJson) {
      try {
        const cleaned = content
          .trim()
          .replace(/^```json\s*/i, "")
          .replace(/```\s*$/, "")
          .trim();
        JSON.parse(cleaned);
      } catch {
        validToCache = false;
      }
    }
    if (validToCache) {
      setCachedResponse(cacheKey, content, cacheTtlMs);
    }
  }

  return content;
}

export interface AIStreamOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  onFinish?: (text: string) => void | Promise<void>;
}

/**
 * Streams a chat completion using Vercel AI SDK (`ai` + `@ai-sdk/openai`)
 * with timeout protection and completion callback.
 */
export function aiStream(
  systemPrompt: string,
  userMessage: string,
  options?: AIStreamOptions,
) {
  const config = resolveAIProviderConfig();
  const provider = getAISDKProvider();
  const temperature = options?.temperature ?? 0.3;
  const maxTokens = options?.maxTokens ?? 4000;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_AI_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  const startedAt = Date.now();
  const lfEnabled = ensureLangfuseOtel();
  const generation = lfEnabled
    ? startObservation(
        "ai-stream",
        {
          model: config.model,
          input: { systemPrompt, userMessage },
          modelParameters: { temperature, maxTokens },
          metadata: {
            provider: config.providerName,
            cacheHit: false,
          },
        },
        { asType: "generation" },
      )
    : null;

  return streamText({
    model: provider(config.model),
    system: systemPrompt,
    prompt: userMessage,
    temperature,
    maxTokens,
    maxRetries: 2,
    abortSignal: controller.signal,
    onError: ({ error }) => {
      clearTimeout(timer);
      const latencyMs = Date.now() - startedAt;
      generation
        ?.update({
          level: "ERROR",
          statusMessage: error instanceof Error ? error.message : String(error),
          metadata: {
            provider: config.providerName,
            cacheHit: false,
            latencyMs,
          },
        })
        .end();
      if (lfEnabled) {
        void flushLangfuse();
      }
      logger.error("AI stream error", error, {
        provider: config.providerName,
        model: config.model,
      });
    },
    onFinish: async ({ text, usage }) => {
      clearTimeout(timer);
      const latencyMs = Date.now() - startedAt;
      generation
        ?.update({
          output: text,
          usageDetails: usage
            ? {
                input: usage.promptTokens ?? 0,
                output: usage.completionTokens ?? 0,
                total: usage.totalTokens ?? 0,
              }
            : undefined,
          metadata: {
            provider: config.providerName,
            cacheHit: false,
            latencyMs,
          },
        })
        .end();
      if (lfEnabled) {
        void flushLangfuse();
      }
      logger.info("AI stream completed", {
        provider: config.providerName,
        model: config.model,
        durationMs: latencyMs,
        responseLength: text.length,
      });
      if (options?.onFinish) {
        await options.onFinish(text);
      }
    },
  });
}
