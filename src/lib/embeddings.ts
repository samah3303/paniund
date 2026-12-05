import OpenAI from "openai";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export const EMBEDDING_DIMENSION = 1536;
const DEFAULT_CHUNK_CHARS = 2000; // ~500 tokens
const DEFAULT_OVERLAP_CHARS = 400; // ~100 tokens

function getEmbeddingClient(): { client: OpenAI; model: string } | null {
  const apiKey =
    process.env.EMBEDDING_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return null;
  }

  const baseURL =
    process.env.EMBEDDING_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1";

  const model = process.env.EMBEDDING_MODEL || "text-embedding-3-small";

  return {
    client: new OpenAI({ apiKey, baseURL }),
    model,
  };
}

/**
 * Normalizes an embedding vector to the configured `EMBEDDING_DIMENSION` (1536)
 * so it is always compatible with the `vector(1536)` column in PostgreSQL.
 */
export function normalizeEmbeddingDimension(values: number[]): number[] {
  if (values.length === EMBEDDING_DIMENSION) {
    return values;
  }
  if (values.length > EMBEDDING_DIMENSION) {
    return values.slice(0, EMBEDDING_DIMENSION);
  }
  const padded = new Array<number>(EMBEDDING_DIMENSION).fill(0);
  for (let i = 0; i < values.length; i++) {
    padded[i] = values[i];
  }
  return padded;
}

/**
 * Formats a numeric vector into a pgvector literal string, e.g. `[0.1,0.2,...]`.
 */
export function formatVectorLiteral(embedding: number[]): string {
  const normalized = normalizeEmbeddingDimension(embedding);
  return `[${normalized.join(",")}]`;
}

/**
 * Generates a 1536-dimensional embedding for the given text using an
 * OpenAI-compatible embeddings endpoint (OpenAI `text-embedding-3-small`,
 * Gemini `text-embedding-004`, etc.).
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const cleaned = text.trim();
  if (!cleaned) {
    return new Array<number>(EMBEDDING_DIMENSION).fill(0);
  }

  const config = getEmbeddingClient();
  if (!config) {
    throw new Error(
      "Embedding API key is not configured (set EMBEDDING_API_KEY or OPENAI_API_KEY)."
    );
  }

  const response = await config.client.embeddings.create({
    model: config.model,
    input: cleaned.slice(0, 8000),
    dimensions: EMBEDDING_DIMENSION,
  });

  const embedding = response.data?.[0]?.embedding;
  if (!embedding || !Array.isArray(embedding)) {
    throw new Error("Embedding endpoint returned an empty embedding vector.");
  }

  return normalizeEmbeddingDimension(embedding);
}

/**
 * Splits long text (resumes, job descriptions) into overlapping chunks of
 * approximately 500 tokens (~2000 characters) with ~100 tokens (~400 chars) overlap.
 */
export function chunkText(
  text: string,
  options?: { chunkSizeChars?: number; overlapChars?: number }
): string[] {
  const cleaned = text.replace(/\r\n/g, "\n").trim();
  if (!cleaned) return [];

  const chunkSize = Math.max(200, options?.chunkSizeChars ?? DEFAULT_CHUNK_CHARS);
  const overlap = Math.min(
    Math.floor(chunkSize / 2),
    Math.max(0, options?.overlapChars ?? DEFAULT_OVERLAP_CHARS)
  );

  if (cleaned.length <= chunkSize) {
    return [cleaned];
  }

  const chunks: string[] = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);

    if (end < cleaned.length) {
      // Prefer breaking on paragraph or sentence boundaries
      const slice = cleaned.slice(start, end);
      const lastParagraph = slice.lastIndexOf("\n\n");
      const lastSentence = Math.max(
        slice.lastIndexOf(". "),
        slice.lastIndexOf(".\n"),
        slice.lastIndexOf("\n")
      );

      if (lastParagraph > chunkSize * 0.5) {
        end = start + lastParagraph + 2;
      } else if (lastSentence > chunkSize * 0.5) {
        end = start + lastSentence + 1;
      }
    }

    const chunk = cleaned.slice(start, end).trim();
    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= cleaned.length) break;
    start = Math.max(start + 1, end - overlap);
  }

  return chunks;
}

export interface IndexDocumentChunksParams {
  userId: string;
  sourceType: "resume" | "job_description" | "rubric" | string;
  text: string;
  jobId?: string | null;
  profileId?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Chunks a document, generates embeddings, and upserts them into `document_chunks`.
 * Safe to call asynchronously; logs and returns 0 if embeddings are not configured.
 */
export async function indexDocumentChunks(
  params: IndexDocumentChunksParams
): Promise<number> {
  const { userId, sourceType, text, jobId = null, profileId = null, metadata } = params;
  const chunks = chunkText(text);
  if (chunks.length === 0) return 0;

  if (!getEmbeddingClient()) {
    logger.warn("Skipping document indexing: EMBEDDING_API_KEY not configured", {
      userId,
      sourceType,
    });
    return 0;
  }

  try {
    // Remove previous chunks for the same source to prevent stale duplicates
    if (jobId) {
      await prisma.$executeRaw`
        DELETE FROM "document_chunks"
        WHERE "user_id" = ${userId} AND "source_type" = ${sourceType} AND "job_id" = ${jobId}
      `;
    } else if (profileId) {
      await prisma.$executeRaw`
        DELETE FROM "document_chunks"
        WHERE "user_id" = ${userId} AND "source_type" = ${sourceType} AND "profile_id" = ${profileId}
      `;
    } else {
      await prisma.$executeRaw`
        DELETE FROM "document_chunks"
        WHERE "user_id" = ${userId} AND "source_type" = ${sourceType}
      `;
    }

    const serializedMeta = metadata ? JSON.stringify(metadata) : null;
    let inserted = 0;

    for (let i = 0; i < chunks.length; i++) {
      const content = chunks[i];
      const embedding = await generateEmbedding(content);
      const vectorLiteral = formatVectorLiteral(embedding);
      const id = randomUUID();

      await prisma.$executeRaw`
        INSERT INTO "document_chunks" (
          "id", "user_id", "job_id", "profile_id", "source_type",
          "chunk_index", "content", "embedding", "metadata", "created_at", "updated_at"
        )
        VALUES (
          ${id}, ${userId}, ${jobId}, ${profileId}, ${sourceType},
          ${i}, ${content}, ${vectorLiteral}::vector, ${serializedMeta}, NOW(), NOW()
        )
      `;
      inserted++;
    }

    return inserted;
  } catch (err) {
    logger.error("Failed to index document chunks", {
      userId,
      sourceType,
      jobId,
      error: err instanceof Error ? err.message : String(err),
    });
    return 0;
  }
}
