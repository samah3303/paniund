import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatVectorLiteral, generateEmbedding } from "@/lib/embeddings";
import { logger } from "@/lib/logger";

export interface HybridSearchParams {
  userId: string;
  query: string;
  limit?: number;
  sourceTypes?: string[];
  /** Optional pre-computed embedding (useful for tests or batching). */
  queryEmbedding?: number[];
}

export interface HybridSearchResult {
  id: string;
  userId: string;
  jobId: string | null;
  profileId: string | null;
  sourceType: string;
  chunkIndex: number;
  content: string;
  metadata: string | null;
  semanticScore: number;
  keywordScore: number;
  rrfScore: number;
}

interface SemanticRow {
  id: string;
  user_id: string;
  job_id: string | null;
  profile_id: string | null;
  source_type: string;
  chunk_index: number;
  content: string;
  metadata: string | null;
  semantic_score: number;
}

interface KeywordRow {
  id: string;
  user_id: string;
  job_id: string | null;
  profile_id: string | null;
  source_type: string;
  chunk_index: number;
  content: string;
  metadata: string | null;
  keyword_score: number;
}

const RRF_K = 60;

/**
 * Merges semantic and keyword ranked lists using Reciprocal Rank Fusion (RRF).
 */
export function computeRrfFusion(
  semanticRows: SemanticRow[],
  keywordRows: KeywordRow[],
  limit: number,
  k: number = RRF_K
): HybridSearchResult[] {
  const merged = new Map<string, HybridSearchResult>();

  semanticRows.forEach((row, idx) => {
    const rank = idx + 1;
    const rrf = 1 / (k + rank);
    merged.set(row.id, {
      id: row.id,
      userId: row.user_id,
      jobId: row.job_id,
      profileId: row.profile_id,
      sourceType: row.source_type,
      chunkIndex: row.chunk_index,
      content: row.content,
      metadata: row.metadata,
      semanticScore: Number(row.semantic_score ?? 0),
      keywordScore: 0,
      rrfScore: rrf,
    });
  });

  keywordRows.forEach((row, idx) => {
    const rank = idx + 1;
    const rrf = 1 / (k + rank);
    const existing = merged.get(row.id);
    if (existing) {
      existing.keywordScore = Number(row.keyword_score ?? 0);
      existing.rrfScore += rrf;
    } else {
      merged.set(row.id, {
        id: row.id,
        userId: row.user_id,
        jobId: row.job_id,
        profileId: row.profile_id,
        sourceType: row.source_type,
        chunkIndex: row.chunk_index,
        content: row.content,
        metadata: row.metadata,
        semanticScore: 0,
        keywordScore: Number(row.keyword_score ?? 0),
        rrfScore: rrf,
      });
    }
  });

  return Array.from(merged.values())
    .sort((a, b) => b.rrfScore - a.rrfScore)
    .slice(0, limit);
}

/**
 * Performs Hybrid Search (pgvector cosine similarity + PostgreSQL full-text
 * ts_rank) over `document_chunks` and merges results with Reciprocal Rank Fusion.
 */
export async function hybridSearch(
  params: HybridSearchParams
): Promise<HybridSearchResult[]> {
  const { userId, query, limit = 5, sourceTypes, queryEmbedding } = params;
  const cleanedQuery = query.trim();
  if (!cleanedQuery || !userId) return [];

  const candidateLimit = Math.max(limit * 4, 20);
  const sourceFilter =
    sourceTypes && sourceTypes.length > 0
      ? Prisma.sql`AND "source_type" = ANY(${sourceTypes})`
      : Prisma.empty;

  let semanticRows: SemanticRow[] = [];
  let keywordRows: KeywordRow[] = [];

  // 1. Semantic similarity search via pgvector
  try {
    const embedding = queryEmbedding ?? (await generateEmbedding(cleanedQuery));
    const vectorLiteral = formatVectorLiteral(embedding);

    semanticRows = await prisma.$queryRaw<SemanticRow[]>`
      SELECT
        "id",
        "user_id",
        "job_id",
        "profile_id",
        "source_type",
        "chunk_index",
        "content",
        "metadata",
        (1 - ("embedding" <=> ${vectorLiteral}::vector))::float8 AS semantic_score
      FROM "document_chunks"
      WHERE "user_id" = ${userId}
        AND "embedding" IS NOT NULL
        ${sourceFilter}
      ORDER BY "embedding" <=> ${vectorLiteral}::vector ASC
      LIMIT ${candidateLimit}
    `;
  } catch (err) {
    logger.warn("Semantic search failed; falling back to keyword search", {
      userId,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 2. Full-text keyword search via PostgreSQL ts_rank
  try {
    keywordRows = await prisma.$queryRaw<KeywordRow[]>`
      SELECT
        "id",
        "user_id",
        "job_id",
        "profile_id",
        "source_type",
        "chunk_index",
        "content",
        "metadata",
        ts_rank(
          to_tsvector('english', "content"),
          plainto_tsquery('english', ${cleanedQuery})
        )::float8 AS keyword_score
      FROM "document_chunks"
      WHERE "user_id" = ${userId}
        AND to_tsvector('english', "content") @@ plainto_tsquery('english', ${cleanedQuery})
        ${sourceFilter}
      ORDER BY keyword_score DESC
      LIMIT ${candidateLimit}
    `;
  } catch (err) {
    logger.warn("Keyword full-text search failed", {
      userId,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return computeRrfFusion(semanticRows, keywordRows, limit);
}

/**
 * Formats retrieved hybrid search chunks into a compact prompt context block.
 */
export function formatRagContext(
  results: HybridSearchResult[],
  maxChars: number = 2500
): string {
  if (results.length === 0) return "";

  const parts: string[] = [];
  let total = 0;

  for (const item of results) {
    const header = `[${item.sourceType}#${item.chunkIndex} | rrf=${item.rrfScore.toFixed(4)}]`;
    const entry = `${header}\n${item.content}`;
    if (total + entry.length > maxChars && parts.length > 0) {
      break;
    }
    parts.push(entry);
    total += entry.length + 2;
  }

  return parts.join("\n\n");
}
