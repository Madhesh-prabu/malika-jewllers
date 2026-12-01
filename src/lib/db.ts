import "server-only";
import { PrismaClient } from "@prisma/client";

/**
 * PostgreSQL through Prisma. Used when a database address is set — the name
 * depends on where the database comes from:
 *   DATABASE_URL            (Neon via Vercel, or set by hand)
 *   POSTGRES_PRISMA_URL     (Supabase / Vercel Postgres integrations)
 *   POSTGRES_URL
 * Without one, the site saves to local files (on your own computer).
 */
export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL || "";
}

export const dbEnabled = () => Boolean(databaseUrl());

const g = globalThis as unknown as { __bmPrisma?: PrismaClient };

export function prisma(): PrismaClient {
  g.__bmPrisma ??= new PrismaClient({ datasourceUrl: databaseUrl() });
  return g.__bmPrisma;
}
