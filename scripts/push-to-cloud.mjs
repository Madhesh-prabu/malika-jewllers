/**
 * One-time copy of the local /data folder to the Vercel cloud storage.
 *
 *   1. On vercel.com, connect "Upstash for Redis" and "Blob" to the project (Storage tab).
 *   2. Copy their environment variables into .env.local
 *      (or run:  npx vercel env pull .env.local)
 *   3. Run:  npm run push-to-cloud
 *
 * It uploads photos to Vercel Blob, rewrites their links, saves everything to Redis,
 * and copies the analytics history. It refuses to overwrite data already in the
 * cloud unless you add --force.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";
import { put } from "@vercel/blob";

const root = path.resolve(import.meta.dirname, "..");
for (const f of [".env.local", ".env"]) if (existsSync(path.join(root, f))) process.loadEnvFile(path.join(root, f));

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url || !token) fail("Redis settings not found. Add KV_REST_API_URL and KV_REST_API_TOKEN to .env.local.");
if (!process.env.BLOB_READ_WRITE_TOKEN) fail("Blob settings not found. Add BLOB_READ_WRITE_TOKEN to .env.local.");

const storeFile = path.join(root, "data", "store.json");
if (!existsSync(storeFile)) fail("No data/store.json found — nothing to copy.");

const redis = new Redis({ url, token });
const force = process.argv.includes("--force");
if (!force && (await redis.exists("bm:store"))) {
  fail("The cloud already has data. Run again with --force to replace it with this computer's data.");
}

const store = JSON.parse(readFileSync(storeFile, "utf8"));
const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
let photos = 0;

async function move(src) {
  const m = /^\/api\/uploads\/([a-f0-9-]{36})\.(jpg|png|webp)$/.exec(src ?? "");
  if (!m) return src;
  const file = path.join(root, "data", "uploads", `${m[1]}.${m[2]}`);
  if (!existsSync(file)) {
    console.warn(`  ! missing photo ${file} — link removed`);
    return "";
  }
  const blob = await put(`uploads/${m[1]}.${m[2]}`, readFileSync(file), {
    access: "public",
    contentType: types[m[2]],
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  photos++;
  return blob.url;
}

console.log("Uploading photos…");
for (const p of store.pieces ?? []) p.image = await move(p.image);
for (const s of store.home?.showcase?.items ?? []) s.image = await move(s.image);

console.log("Saving data…");
await redis.set("bm:store", store);

const analyticsFile = path.join(root, "data", "analytics.json");
let days = 0;
if (existsSync(analyticsFile)) {
  console.log("Copying analytics…");
  const a = JSON.parse(readFileSync(analyticsFile, "utf8"));
  for (const [date, d] of Object.entries(a.days ?? {})) {
    const fields = { views: d.views, visitors: d.visitors };
    for (const [pre, key] of [["p:", "pages"], ["pr:", "products"], ["r:", "referrers"], ["dv:", "devices"], ["e:", "events"]])
      for (const [k, v] of Object.entries(d[key] ?? {})) fields[pre + k] = v;
    await redis.hset(`an:d:${date}`, fields);
    await redis.expire(`an:d:${date}`, 400 * 86400);
    days++;
  }
}

console.log(`\nDone: ${store.pieces?.length ?? 0} products, ${photos} photos, ${store.savings?.members?.length ?? 0} savings members, ${days} days of analytics.`);
console.log("Open your Vercel site's admin panel to check.");

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
