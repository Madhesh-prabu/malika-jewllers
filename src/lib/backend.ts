import "server-only";
import { Redis as Upstash } from "@upstash/redis";
import { createClient } from "redis";
import { dbEnabled } from "@/lib/db";

/**
 * Where data is kept (first one configured wins).
 *
 *  - PostgreSQL via Prisma (DATABASE_URL) — see lib/db.ts.
 *  - Photos on Cloudinary (CLOUDINARY_URL) — see lib/uploads.ts.
 *
 *  - Local / your own server: JSON files in /data (no setup needed).
 *  - Vercel: the file system is read-only, so data goes to Redis and photos to
 *    Vercel Blob. Both are added from the Vercel dashboard (Storage tab), which
 *    sets the environment variables automatically. Either kind of Redis works:
 *      Upstash for Redis → KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL/_TOKEN)
 *      Redis (Redis Cloud) → REDIS_URL
 *      Blob → BLOB_READ_WRITE_TOKEN
 */

/** The few Redis operations the site needs, the same for both kinds of Redis. */
export interface KV {
  getJSON<T>(key: string): Promise<T | null>;
  setJSON(key: string, value: unknown): Promise<void>;
  getStr(key: string): Promise<string | null>;
  /** Set only if missing, with an expiry in seconds. */
  setNX(key: string, value: string, ex: number): Promise<void>;
  /** Add to a set; true if it was new. */
  sadd(key: string, member: string): Promise<boolean>;
  /** Increment several hash fields by 1 and refresh expiries. */
  hincrMany(key: string, fields: string[], ttl: number, also?: { key: string; ttl: number }): Promise<void>;
  hgetallMany(keys: string[]): Promise<(Record<string, string> | null)[]>;
}

const parse = <T,>(v: unknown): T | null => (v == null ? null : typeof v === "string" ? (JSON.parse(v) as T) : (v as T));

function upstashKV(r: Upstash): KV {
  return {
    getJSON: async (k) => parse(await r.get(k)),
    setJSON: async (k, v) => void (await r.set(k, JSON.stringify(v))),
    getStr: async (k) => {
      const v = await r.get(k);
      return v == null ? null : String(v);
    },
    setNX: async (k, v, ex) => void (await r.set(k, v, { nx: true, ex })),
    sadd: async (k, m) => (await r.sadd(k, m)) === 1,
    hincrMany: async (k, fields, ttl, also) => {
      const p = r.pipeline();
      for (const f of fields) p.hincrby(k, f, 1);
      p.expire(k, ttl);
      if (also) p.expire(also.key, also.ttl);
      await p.exec();
    },
    hgetallMany: async (keys) => {
      if (keys.length === 0) return [];
      const p = r.pipeline();
      for (const k of keys) p.hgetall(k);
      const res = (await p.exec()) as (Record<string, unknown> | null)[];
      return res.map((h) => (h ? Object.fromEntries(Object.entries(h).map(([a, b]) => [a, String(b)])) : null));
    },
  };
}

type NodeRedis = ReturnType<typeof createClient>;

function nodeKV(getClient: () => Promise<NodeRedis>): KV {
  return {
    getJSON: async (k) => parse(await (await getClient()).get(k)),
    setJSON: async (k, v) => void (await (await getClient()).set(k, JSON.stringify(v))),
    getStr: async (k) => (await (await getClient()).get(k)) ?? null,
    setNX: async (k, v, ex) => void (await (await getClient()).set(k, v, { NX: true, EX: ex })),
    sadd: async (k, m) => (await (await getClient()).sAdd(k, m)) === 1,
    hincrMany: async (k, fields, ttl, also) => {
      const m = (await getClient()).multi();
      for (const f of fields) m.hIncrBy(k, f, 1);
      m.expire(k, ttl);
      if (also) m.expire(also.key, also.ttl);
      await m.exec();
    },
    hgetallMany: async (keys) => {
      const c = await getClient();
      const res = await Promise.all(keys.map((k) => c.hGetAll(k)));
      return res.map((h) => (h && Object.keys(h).length ? (h as Record<string, string>) : null));
    },
  };
}

// Reuse one connection per server instance.
const g = globalThis as unknown as { __bmKV?: KV | null; __bmNodeRedis?: Promise<NodeRedis> };

export function kv(): KV | null {
  if (g.__bmKV !== undefined) return g.__bmKV;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const redisUrl = process.env.REDIS_URL || process.env.KV_URL;
  if (url && token) g.__bmKV = upstashKV(new Upstash({ url, token }));
  else if (redisUrl)
    g.__bmKV = nodeKV(() => {
      const pending: Promise<NodeRedis> =
        g.__bmNodeRedis ??
        (async () => {
          const c: NodeRedis = createClient({ url: redisUrl });
          c.on("error", (e) => console.error("Redis error:", e));
          await c.connect();
          return c;
        })().catch((e) => {
          g.__bmNodeRedis = undefined; // retry on the next request
          throw e;
        });
      g.__bmNodeRedis = pending;
      return pending;
    });
  else g.__bmKV = null;
  return g.__bmKV;
}

export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Cloudinary for photos: CLOUDINARY_URL, or CLOUDINARY_CLOUD_NAME + _API_KEY + _API_SECRET. */
export const cloudinaryEnabled = () =>
  Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
  );

/** Running on Vercel, where local files cannot be saved. */
export const onVercel = () => Boolean(process.env.VERCEL);

/** What's missing for saving to work on this server (empty = all good). */
export function storageProblems(): string[] {
  if (!onVercel()) return [];
  const missing: string[] = [];
  if (!dbEnabled() && !kv()) missing.push("a database (for rates, products, members and settings)");
  if (!cloudinaryEnabled() && !blobEnabled()) missing.push("Cloudinary (for photos)");
  return missing;
}

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Storage is not connected on Vercel. Open Admin → Dashboard for the setup steps.");
  }
}
