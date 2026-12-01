import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { kv, onVercel, type KV } from "@/lib/backend";
import { dbEnabled, prisma } from "@/lib/db";
import { DATA_DIR } from "@/lib/store";

/**
 * First-party, cookie-free visitor analytics.
 *
 * Only daily totals are kept. A visitor is counted once per day using a hash
 * of (daily random salt + IP + browser), the same approach as Plausible: the
 * salt is replaced every day, and no IP address or identifier is ever stored.
 *
 * Storage: a JSON file locally; on Vercel, counters in Upstash Redis
 * (one hash per day: "an:d:YYYY-MM-DD").
 */

const DAY_SECONDS = 86400;
const rk = {
  day: (d: string) => `an:d:${d}`,
  salt: (d: string) => `an:salt:${d}`,
  seen: (d: string) => `an:seen:${d}`,
};

async function redisSalt(r: KV, date: string) {
  const existing = await r.getStr(rk.salt(date));
  if (existing) return existing;
  await r.setNX(rk.salt(date), randomBytes(16).toString("hex"), 2 * DAY_SECONDS);
  return (await r.getStr(rk.salt(date)))!;
}

/** Count into the Postgres database. Returns false when no database is set. */
async function dbRecord(ip: string, ua: string, fields: string[]): Promise<boolean> {
  if (!dbEnabled()) return false;
  const db = prisma();
  const date = dayKey();
  const salt =
    (await db.analyticsSalt.findUnique({ where: { date } }))?.salt ??
    (
      await db.analyticsSalt.upsert({
        where: { date },
        create: { date, salt: randomBytes(16).toString("hex") },
        update: {},
      })
    ).salt;
  const hash = createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex").slice(0, 16);
  const added = await db.analyticsVisitor.createMany({ data: [{ date, hash }], skipDuplicates: true });
  const all = added.count > 0 ? ["visitors", ...fields] : fields;
  // One statement: add 1 to every counter for today.
  await db.$executeRaw`
    INSERT INTO "AnalyticsCount" ("date", "field", "count")
    SELECT ${date}, f, 1 FROM unnest(${all}::text[]) AS f
    ON CONFLICT ("date", "field") DO UPDATE SET "count" = "AnalyticsCount"."count" + 1`;
  // Visitor hashes are only needed for today and yesterday.
  if (Math.random() < 0.02) {
    const cutoff = addDays(date, -2);
    await db.analyticsVisitor.deleteMany({ where: { date: { lt: cutoff } } });
    await db.analyticsSalt.deleteMany({ where: { date: { lt: cutoff } } });
  }
  return true;
}

/** Count into Redis. Returns false when Redis isn't in use. */
async function redisRecord(ip: string, ua: string, fields: string[]): Promise<boolean> {
  const r = kv();
  if (!r) return false;
  const date = dayKey();
  const salt = await redisSalt(r, date);
  const h = createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex").slice(0, 16);
  const isNew = await r.sadd(rk.seen(date), h);
  await r.hincrMany(rk.day(date), isNew ? ["visitors", ...fields] : fields, 400 * DAY_SECONDS, {
    key: rk.seen(date),
    ttl: 2 * DAY_SECONDS,
  });
  return true;
}

/** Turn a Redis day hash back into a Day. */
function dayFromHash(h: Record<string, unknown> | null): Day {
  const d = emptyDay();
  if (!h) return d;
  const prefixes: [string, keyof Omit<Day, "views" | "visitors">][] = [
    ["p:", "pages"],
    ["pr:", "products"],
    ["r:", "referrers"],
    ["dv:", "devices"],
    ["e:", "events"],
  ];
  for (const [k, v] of Object.entries(h)) {
    const n = Number(v) || 0;
    if (k === "views") d.views = n;
    else if (k === "visitors") d.visitors = n;
    else {
      const hit = prefixes.find(([pre]) => k.startsWith(pre));
      if (hit) d[hit[1]][k.slice(hit[0].length)] = n;
    }
  }
  return d;
}

export const EVENT_NAMES = ["whatsapp_chat", "product_enquiry", "scheme_enrol", "call", "instagram", "digigold"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

type Counts = Record<string, number>;
export type Day = {
  views: number;
  visitors: number;
  pages: Counts;
  products: Counts;
  referrers: Counts;
  devices: Counts;
  events: Counts;
};
type Data = { days: Record<string, Day>; today: { date: string; salt: string; seen: string[] } };

const FILE = path.join(DATA_DIR, "analytics.json");
const KEEP_DAYS = 400;

let data: Data | null = null;
let loading: Promise<Data> | null = null;
let flushTimer: NodeJS.Timeout | null = null;
let seen = new Set<string>();

/** YYYY-MM-DD in India time. */
export function dayKey(d = new Date()) {
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

async function load(): Promise<Data> {
  if (data) return data;
  loading ??= (async () => {
    try {
      data = JSON.parse(await fs.readFile(FILE, "utf8")) as Data;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      data = { days: {}, today: { date: "", salt: "", seen: [] } };
    }
    seen = new Set(data.today.seen);
    return data;
  })();
  return loading;
}

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(async () => {
    flushTimer = null;
    if (!data) return;
    data.today.seen = [...seen];
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data), "utf8");
    await fs.rename(tmp, FILE);
  }, 2000);
}

function emptyDay(): Day {
  return { views: 0, visitors: 0, pages: {}, products: {}, referrers: {}, devices: {}, events: {} };
}

function bump(c: Counts, k: string, by = 1) {
  c[k] = (c[k] ?? 0) + by;
}

async function today() {
  const d = await load();
  const key = dayKey();
  if (d.today.date !== key) {
    d.today = { date: key, salt: randomBytes(16).toString("hex"), seen: [] };
    seen = new Set();
    // Drop very old days.
    const keys = Object.keys(d.days).sort();
    for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete d.days[k];
  }
  d.days[key] ??= emptyDay();
  return { d, day: d.days[key] };
}

function deviceOf(ua: string) {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return "Tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function isBot(ua: string) {
  return !ua || /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp\//i.test(ua);
}

function countVisitor(d: Data, day: Day, ip: string, ua: string) {
  const h = createHash("sha256").update(`${d.today.salt}|${ip}|${ua}`).digest("hex").slice(0, 16);
  if (!seen.has(h)) {
    seen.add(h);
    day.visitors++;
  }
}

export async function recordPageview(p: { path: string; referrerHost: string | null | undefined; ip: string; ua: string }) {
  const product = /^\/collections\/([a-z0-9-]+)$/.exec(p.path);
  const fields = ["views", `p:${p.path}`, `dv:${deviceOf(p.ua)}`];
  if (product) fields.push(`pr:${product[1]}`);
  if (p.referrerHost !== undefined) fields.push(`r:${p.referrerHost ?? "Direct"}`);
  if ((await dbRecord(p.ip, p.ua, fields)) || (await redisRecord(p.ip, p.ua, fields))) return;
  if (onVercel()) return; // no storage connected — nothing can be saved

  const { d, day } = await today();
  day.views++;
  countVisitor(d, day, p.ip, p.ua);
  bump(day.pages, p.path);
  if (product) bump(day.products, product[1]);
  if (p.referrerHost !== undefined) bump(day.referrers, p.referrerHost ?? "Direct");
  bump(day.devices, deviceOf(p.ua));
  scheduleFlush();
}

export async function recordEvent(name: EventName, ip: string, ua: string) {
  if ((await dbRecord(ip, ua, [`e:${name}`])) || (await redisRecord(ip, ua, [`e:${name}`]))) return;
  if (onVercel()) return;

  const { d, day } = await today();
  countVisitor(d, day, ip, ua);
  bump(day.events, name);
  scheduleFlush();
}

/* ── Reporting ──────────────────────────────────────────── */

export type Report = {
  range: number;
  series: { date: string; visitors: number; views: number; enquiries: number }[];
  totals: Totals;
  previous: Totals;
  pages: [string, number][];
  products: [string, number][];
  referrers: [string, number][];
  devices: [string, number][];
  events: [EventName, number][];
};
type Totals = { visitors: number; views: number; enquiries: number; productViews: number };

const ENQUIRY_EVENTS: EventName[] = ["whatsapp_chat", "product_enquiry", "scheme_enrol", "call"];

function addDays(key: string, n: number) {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function sum(c: Counts) {
  return Object.values(c).reduce((a, b) => a + b, 0);
}

function top(c: Counts, n: number): [string, number][] {
  return Object.entries(c)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

export async function getReport(range: number): Promise<Report> {
  const end = dayKey();
  const dates = Array.from({ length: 2 * range }, (_, i) => addDays(end, -(2 * range - 1) + i));
  let lookup: (date: string) => Day;

  const r = kv();
  if (dbEnabled()) {
    const rows = await prisma().analyticsCount.findMany({ where: { date: { in: dates } } });
    const byDate = new Map<string, Record<string, string>>();
    for (const row of rows) {
      const h = byDate.get(row.date) ?? {};
      h[row.field] = String(row.count);
      byDate.set(row.date, h);
    }
    lookup = (date) => dayFromHash(byDate.get(date) ?? null);
  } else if (r) {
    const hashes = await r.hgetallMany(dates.map((date) => rk.day(date)));
    const map = new Map(dates.map((date, i) => [date, dayFromHash(hashes[i])]));
    lookup = (date) => map.get(date) ?? emptyDay();
  } else if (onVercel()) {
    lookup = () => emptyDay();
  } else {
    const d = await load();
    lookup = (date) => d.days[date] ?? emptyDay();
  }

  const days = (from: number, count: number) =>
    Array.from({ length: count }, (_, i) => {
      const date = addDays(end, from + i);
      return { date, day: lookup(date) };
    });

  const current = days(-(range - 1), range);
  const prev = days(-(2 * range - 1), range);

  const totals = (list: { day: Day }[]): Totals => ({
    visitors: list.reduce((a, x) => a + x.day.visitors, 0),
    views: list.reduce((a, x) => a + x.day.views, 0),
    enquiries: list.reduce((a, x) => a + ENQUIRY_EVENTS.reduce((s, e) => s + (x.day.events[e] ?? 0), 0), 0),
    productViews: list.reduce((a, x) => a + sum(x.day.products), 0),
  });

  const merged = { pages: {} as Counts, products: {} as Counts, referrers: {} as Counts, devices: {} as Counts, events: {} as Counts };
  for (const { day } of current)
    for (const k of Object.keys(merged) as (keyof typeof merged)[])
      for (const [name, n] of Object.entries(day[k])) bump(merged[k], name, n);

  return {
    range,
    series: current.map(({ date, day }) => ({
      date,
      visitors: day.visitors,
      views: day.views,
      enquiries: ENQUIRY_EVENTS.reduce((s, e) => s + (day.events[e] ?? 0), 0),
    })),
    totals: totals(current),
    previous: totals(prev),
    pages: top(merged.pages, 8),
    products: top(merged.products, 8),
    referrers: top(merged.referrers, 6),
    devices: top(merged.devices, 3),
    events: EVENT_NAMES.map((e) => [e, merged.events[e] ?? 0]),
  };
}
