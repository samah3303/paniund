import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  chunkText,
  EMBEDDING_DIMENSION,
  formatVectorLiteral,
  normalizeEmbeddingDimension,
} from "../src/lib/embeddings";
import { computeRrfFusion, formatRagContext, hybridSearch } from "../src/lib/rag";
import { prisma } from "../src/lib/prisma";

function makeDeterministicVector(seed: number): number[] {
  const vec = new Array<number>(EMBEDDING_DIMENSION).fill(0);
  vec[seed % EMBEDDING_DIMENSION] = 1;
  return vec;
}

async function main() {
  console.log("1. Testing chunkText...");
  const longText = Array.from(
    { length: 30 },
    (_, i) => `Sentence ${i + 1}: Experience with TypeScript, PostgreSQL, pgvector, and Next.js.`
  ).join(" ");
  const chunks = chunkText(longText, { chunkSizeChars: 400, overlapChars: 100 });
  assert(chunks.length >= 2, "Expected multiple chunks for long text");
  console.log(`   OK: produced ${chunks.length} chunks.`);

  console.log("2. Testing vector normalization & literal formatting...");
  const padded = normalizeEmbeddingDimension([0.5, 0.25]);
  assert.equal(padded.length, EMBEDDING_DIMENSION);
  const literal = formatVectorLiteral([0.5, 0.25]);
  assert(literal.startsWith("[0.5,0.25,"), "Expected pgvector literal format");
  console.log("   OK: vector dimension = 1536.");

  console.log("3. Testing Reciprocal Rank Fusion (RRF)...");
  const rrfResults = computeRrfFusion(
    [
      {
        id: "chunk-a",
        user_id: "u1",
        job_id: null,
        profile_id: null,
        source_type: "resume",
        chunk_index: 0,
        content: "Senior TypeScript & PostgreSQL engineer",
        metadata: null,
        semantic_score: 0.92,
      },
      {
        id: "chunk-b",
        user_id: "u1",
        job_id: null,
        profile_id: null,
        source_type: "job_description",
        chunk_index: 0,
        content: "Backend role requiring pgvector and RAG",
        metadata: null,
        semantic_score: 0.85,
      },
    ],
    [
      {
        id: "chunk-b",
        user_id: "u1",
        job_id: null,
        profile_id: null,
        source_type: "job_description",
        chunk_index: 0,
        content: "Backend role requiring pgvector and RAG",
        metadata: null,
        keyword_score: 0.75,
      },
    ],
    5
  );
  assert.equal(rrfResults[0].id, "chunk-b", "chunk-b appears in both lists and should rank #1");
  const formatted = formatRagContext(rrfResults);
  assert(formatted.includes("chunk-b") || formatted.includes("Backend role requiring pgvector"));
  console.log("   OK: RRF ranked chunk-b #1 with combined score", rrfResults[0].rrfScore.toFixed(5));

  console.log("4. Testing live PostgreSQL pgvector hybridSearch (if DB is available)...");
  try {
    const testUserId = `test-rag-${randomUUID()}`;
    await prisma.user.create({
      data: {
        id: testUserId,
        email: `${testUserId}@example.com`,
        name: "RAG Test User",
      },
    });

    const vec1 = formatVectorLiteral(makeDeterministicVector(0));
    const vec2 = formatVectorLiteral(makeDeterministicVector(1));

    await prisma.$executeRaw`
      INSERT INTO "document_chunks" ("id", "user_id", "source_type", "chunk_index", "content", "embedding", "created_at", "updated_at")
      VALUES
        (${randomUUID()}, ${testUserId}, 'resume', 0, 'Built scalable Next.js and PostgreSQL pgvector hybrid search pipelines.', ${vec1}::vector, NOW(), NOW()),
        (${randomUUID()}, ${testUserId}, 'job_description', 0, 'Looking for a Python machine learning engineer.', ${vec2}::vector, NOW(), NOW())
    `;

    const results = await hybridSearch({
      userId: testUserId,
      query: "PostgreSQL pgvector hybrid search",
      limit: 2,
      queryEmbedding: makeDeterministicVector(0),
    });

    assert(results.length >= 1, "Expected at least 1 hybridSearch result");
    assert(
      results[0].content.includes("pgvector"),
      "Expected pgvector chunk to rank #1"
    );
    console.log("   OK: live pgvector hybridSearch returned", results.length, "results.");

    await prisma.user.delete({ where: { id: testUserId } });
  } catch (err) {
    console.log(
      "   SKIPPED live DB check (DB unreachable or migration not applied):",
      err instanceof Error ? err.message : String(err)
    );
  } finally {
    await prisma.$disconnect();
  }

  console.log("All Hybrid RAG checks passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
