import { PrismaClient } from "@prisma/client";

declare global {
  var prismaGlobal: PrismaClient | undefined;
}

/**
 * Builds a serverless-friendly PostgreSQL connection URL with bounded pooling
 * parameters (and pgbouncer mode when targeting a Neon pooler host).
 */
function buildDatasourceUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return undefined;

  try {
    const parsed = new URL(rawUrl);
    const params = parsed.searchParams;

    if (!params.has("connection_limit")) {
      params.set("connection_limit", process.env.NODE_ENV === "production" ? "5" : "10");
    }
    if (!params.has("pool_timeout")) {
      params.set("pool_timeout", "15");
    }
    if (parsed.hostname.includes("-pooler.") && !params.has("pgbouncer")) {
      params.set("pgbouncer", "true");
    }

    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function createPrismaClient(): PrismaClient {
  const datasourceUrl = buildDatasourceUrl();

  return new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma: PrismaClient = globalThis.prismaGlobal ?? createPrismaClient();

// Cache singleton on globalThis to prevent pool exhaustion across HMR and warm serverless invocations
globalThis.prismaGlobal = prisma;
