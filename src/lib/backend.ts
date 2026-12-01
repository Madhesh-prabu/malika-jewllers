import "server-only";
import { Redis } from "@upstash/redis";

/**
 * Where data is kept.
 *
 *  - Local / your own server: JSON files in /data (no setup needed).
 *  - Vercel: the file system is read-only, so data goes to Upstash Redis and
 *    photos to Vercel Blob. Both are added from the Vercel dashboard
 *    (Storage tab), which sets these environment variables automatically:
 *      KV_REST_API_URL + KV_REST_API_TOKEN   (or UPSTASH_REDIS_REST_URL + _TOKEN)
 *      BLOB_READ_WRITE_TOKEN
 */

let client: Redis | null | undefined;

export function redis(): Redis | null {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Running on Vercel, where local files cannot be saved. */
export const onVercel = () => Boolean(process.env.VERCEL);

/** What's missing for saving to work on this server (empty = all good). */
export function storageProblems(): string[] {
  if (!onVercel()) return [];
  const missing: string[] = [];
  if (!redis()) missing.push("Upstash Redis (for rates, products, members and settings)");
  if (!blobEnabled()) missing.push("Vercel Blob (for photos)");
  return missing;
}

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Storage is not connected on Vercel. Open Admin → Dashboard for the setup steps.");
  }
}
