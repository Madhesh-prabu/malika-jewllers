/**
 * One-time copy of this computer's /data folder to the online storage used by
 * the live site.
 *
 *   1. Put the same settings the live site uses into .env.local:
 *        DATABASE_URL            (PostgreSQL — Neon, Supabase, …)
 *        CLOUDINARY_URL          (photos)
 *      (Redis + Vercel Blob also still work: KV_REST_API_URL/TOKEN or REDIS_URL, BLOB_READ_WRITE_TOKEN.)
 *   2. Run:  npm run push-to-cloud
 *
 * Photos are uploaded and their links rewritten; products, settings, savings
 * members and analytics are copied. It will not replace data already online
 * unless you add --force.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
for (const f of [".env.local", ".env"]) if (existsSync(path.join(root, f))) process.loadEnvFile(path.join(root, f));

const env = process.env;
const dbUrl = env.DATABASE_URL || env.POSTGRES_PRISMA_URL || env.POSTGRES_URL;
const restUrl = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
const restToken = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
const redisUrl = env.REDIS_URL || env.KV_URL;
const hasCloudinary = Boolean(env.CLOUDINARY_URL || (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET));
const hasBlob = Boolean(env.BLOB_READ_WRITE_TOKEN);
const force = process.argv.includes("--force");

if (!dbUrl && !(restUrl && restToken) && !redisUrl) fail("No online database found. Add DATABASE_URL to .env.local.");
if (!hasCloudinary && !hasBlob) fail("No photo storage found. Add CLOUDINARY_URL to .env.local.");

const storeFile = path.join(root, "data", "store.json");
if (!existsSync(storeFile)) fail("No data/store.json found — nothing to copy.");
const store = JSON.parse(readFileSync(storeFile, "utf8"));
const analyticsFile = path.join(root, "data", "analytics.json");
const analytics = existsSync(analyticsFile) ? JSON.parse(readFileSync(analyticsFile, "utf8")) : { days: {} };

/* ── Data target ─────────────────────────────────────────── */
let target;
if (dbUrl) {
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient({ datasourceUrl: dbUrl });
  target = {
    name: "PostgreSQL database",
    hasData: async () => Boolean(await db.siteData.findUnique({ where: { key: "store" } })),
    saveStore: (s) => db.siteData.upsert({ where: { key: "store" }, create: { key: "store", value: s }, update: { value: s } }),
    saveDay: async (date, fields) => {
      for (const [field, count] of Object.entries(fields))
        await db.analyticsCount.upsert({ where: { date_field: { date, field } }, create: { date, field, count }, update: { count } });
    },
    close: () => db.$disconnect(),
  };
} else if (restUrl && restToken) {
  const { Redis } = await import("@upstash/redis");
  const r = new Redis({ url: restUrl, token: restToken });
  target = {
    name: "Redis",
    hasData: async () => (await r.exists("bm:store")) > 0,
    saveStore: (s) => r.set("bm:store", JSON.stringify(s)),
    saveDay: async (date, fields) => {
      await r.hset(`an:d:${date}`, fields);
      await r.expire(`an:d:${date}`, 400 * 86400);
    },
    close: async () => {},
  };
} else {
  const { createClient } = await import("redis");
  const c = createClient({ url: redisUrl });
  await c.connect();
  target = {
    name: "Redis",
    hasData: async () => (await c.exists("bm:store")) > 0,
    saveStore: (s) => c.set("bm:store", JSON.stringify(s)),
    saveDay: async (date, fields) => {
      await c.hSet(`an:d:${date}`, Object.fromEntries(Object.entries(fields).map(([a, b]) => [a, String(b)])));
      await c.expire(`an:d:${date}`, 400 * 86400);
    },
    close: () => c.quit(),
  };
}

if (!force && (await target.hasData())) {
  await target.close();
  fail("The live site already has data. Run again with --force to replace it with this computer's data.");
}

/* ── Photo target ────────────────────────────────────────── */
const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
let uploadPhoto;
if (hasCloudinary) {
  const { v2: cloudinary } = await import("cloudinary");
  if (!env.CLOUDINARY_URL)
    cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
  cloudinary.config({ secure: true });
  uploadPhoto = async (file, id) => {
    const res = await cloudinary.uploader.upload(file, { folder: "bm-mallika", public_id: id, resource_type: "image", overwrite: true });
    return res.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
  };
} else {
  const { put } = await import("@vercel/blob");
  uploadPhoto = async (file, id, ext) =>
    (await put(`uploads/${id}.${ext}`, readFileSync(file), { access: "public", contentType: types[ext], addRandomSuffix: false, allowOverwrite: true })).url;
}

let photos = 0;
async function move(src) {
  const m = /^\/api\/uploads\/([a-f0-9-]{36})\.(jpg|png|webp)$/.exec(src ?? "");
  if (!m) return src;
  const file = path.join(root, "data", "uploads", `${m[1]}.${m[2]}`);
  if (!existsSync(file)) {
    console.warn(`  ! missing photo ${file} — link removed`);
    return "";
  }
  photos++;
  return uploadPhoto(file, m[1], m[2]);
}

console.log(`Uploading photos to ${hasCloudinary ? "Cloudinary" : "Vercel Blob"}…`);
for (const p of store.pieces ?? []) p.image = await move(p.image);
for (const s of store.home?.showcase?.items ?? []) s.image = await move(s.image);

console.log(`Saving data to the ${target.name}…`);
await target.saveStore(store);

let days = 0;
for (const [date, d] of Object.entries(analytics.days ?? {})) {
  const fields = { views: d.views, visitors: d.visitors };
  for (const [pre, key] of [["p:", "pages"], ["pr:", "products"], ["r:", "referrers"], ["dv:", "devices"], ["e:", "events"]])
    for (const [k, v] of Object.entries(d[key] ?? {})) fields[pre + k] = v;
  await target.saveDay(date, fields);
  days++;
}
await target.close();

console.log(`\nDone: ${store.pieces?.length ?? 0} products, ${photos} photos, ${store.savings?.members?.length ?? 0} savings members, ${days} days of analytics.`);
console.log("Open the live site's admin panel to check.");

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
