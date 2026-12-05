-- Enable pgvector extension in Neon PostgreSQL
CREATE EXTENSION IF NOT EXISTS vector;

-- Create document_chunks table for Hybrid RAG (semantic + full-text)
CREATE TABLE IF NOT EXISTS "document_chunks" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "job_id" TEXT,
  "profile_id" TEXT,
  "source_type" TEXT NOT NULL,
  "chunk_index" INTEGER NOT NULL DEFAULT 0,
  "content" TEXT NOT NULL,
  "embedding" vector(1536),
  "metadata" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "document_chunks_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "document_chunks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "document_chunks_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "document_chunks_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Standard relational indexes
CREATE INDEX IF NOT EXISTS "document_chunks_user_id_idx" ON "document_chunks"("user_id");
CREATE INDEX IF NOT EXISTS "document_chunks_user_id_source_type_idx" ON "document_chunks"("user_id", "source_type");
CREATE INDEX IF NOT EXISTS "document_chunks_job_id_idx" ON "document_chunks"("job_id");
CREATE INDEX IF NOT EXISTS "document_chunks_profile_id_idx" ON "document_chunks"("profile_id");

-- HNSW index for fast approximate nearest neighbor cosine similarity search
CREATE INDEX IF NOT EXISTS "document_chunks_embedding_hnsw_idx"
  ON "document_chunks" USING hnsw ("embedding" vector_cosine_ops);

-- GIN index for fast PostgreSQL full-text keyword search
CREATE INDEX IF NOT EXISTS "document_chunks_content_gin_idx"
  ON "document_chunks" USING gin (to_tsvector('english', "content"));
