import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { catalogue as sampleCatalogue, type Art, type Category, type Piece } from "@/config/catalogue";
import { siteConfig } from "@/config/site";
import { DEFAULT_MAKING } from "@/lib/pricing";
import type { Enrolment, SchemeMember, SchemePlan } from "@/lib/savings-calc";
import { DEFAULT_TERMS } from "@/lib/scheme-terms";
import { kv, onVercel, StorageNotConfiguredError } from "@/lib/backend";
import type { Prisma } from "@prisma/client";
import { dbEnabled, prisma } from "@/lib/db";

/**
 * File-backed data store for everything the admin panel edits.
 *
 * Data lives in /data/store.json (created from the defaults in /src/config on
 * first run). Uploaded photos live in /data/uploads. Both are outside /public
 * so they survive rebuilds; back the /data folder up like any database.
 */

export type GoldRate = { karat: string; price: number };

export type Rates = {
  gold: GoldRate[];
  silverPerGram: number;
  silverPerKg: number;
  note: string;
  /** ISO time of the last update from the admin panel; null = default demo values. */
  updatedAt: string | null;
};

export type RateLogEntry = {
  at: string;
  gold: GoldRate[];
  silverPerGram: number;
  silverPerKg: number;
};

export type Contact = {
  phoneDisplay: string;
  whatsappNumber: string;
  whatsappMessage: string;
  instagramHandle: string;
  instagramUrl: string;
  address: string;
  hours: string;
};

export type DigiGold = {
  /** When off, the DigiGold page invites visitors to enquire on WhatsApp instead. */
  enabled: boolean;
  providerName: string;
  providerUrl: string;
  /** Minimum purchase in ₹, shown on the page; 0 hides it. */
  minAmount: number;
  note: string;
};

export type StoredPiece = Piece & {
  id: string;
  /** Hidden pieces stay in the admin panel but are not shown on the site. */
  published: boolean;
  /** Sample pieces carry the "SAMPLE" badge. */
  sample: boolean;
  createdAt: string;
  updatedAt: string;
};

export type MenuKey = "digigold" | "collections" | "instagram" | "whatsapp" | "about";
export const MENU_KEYS: MenuKey[] = ["digigold", "collections", "instagram", "whatsapp", "about"];

export type MenuItemSettings = {
  key: MenuKey;
  title: string;
  description: string;
  cta: string;
  visible: boolean;
};

export type ShowcaseItem = {
  id: string;
  name: string;
  category: Category;
  art: Art;
  image: string;
};

export type HomeSettings = {
  hero: {
    show: boolean;
    greetingTamil: string;
    greeting: string;
    headlineStart: string;
    headlineEmphasis: string;
    headlineEnd: string;
    tagline: string;
  };
  /** Menu cards in display order. */
  menu: MenuItemSettings[];
  showcase: { show: boolean; title: string; subtitle: string; items: ShowcaseItem[] };
  updatedAt: string;
};

export type Store = {
  home: HomeSettings;
  rates: Rates;
  rateHistory: RateLogEntry[];
  contact: Contact;
  digiGold: DigiGold;
  pieces: StoredPiece[];
  savings: Savings;
};

export type Savings = {
  plans: SchemePlan[];
  members: SchemeMember[];
  enrolments: Enrolment[];
  /** Scheme Terms shown at /gold-savings/terms. "## " starts a heading, "- " a bullet. */
  terms: { text: string; updatedAt: string };
  /** Customer logins, keyed by mobile number ("91XXXXXXXXXX"). Server-only — never send to the browser. */
  customers: Record<string, CustomerAuth>;
};

export type CustomerAuth = {
  /** scrypt hash of the PIN (4 digits; older ones 6), "salt:hash" (hex). */
  pinHash: string;
  /** Changing the PIN signs the customer out everywhere. */
  pinSetAt: string;
  failedAttempts: number;
  lockedUntil?: string;
  lastLoginAt?: string;
};

export const DATA_DIR = path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const STORE_FILE = path.join(DATA_DIR, "store.json");

const defaultMenu: MenuItemSettings[] = [
  { key: "digigold", title: "Gold Savings", description: "Save in gold every month.", cta: "Explore", visible: true },
  { key: "collections", title: "Collections", description: "Necklaces, bangles, jimikki & more.", cta: "View all", visible: true },
  { key: "instagram", title: "Instagram", description: "Discover our latest collections.", cta: "Follow", visible: true },
  { key: "whatsapp", title: "WhatsApp", description: "Contact us directly.", cta: "Chat now", visible: true },
  { key: "about", title: "About Us", description: "Our story and tradition.", cta: "Read more", visible: true },
];

function defaultHome(): HomeSettings {
  return {
    hero: {
      show: true,
      greetingTamil: "வணக்கம்",
      greeting: "Welcome",
      headlineStart: "Elegance.",
      headlineEmphasis: "Tradition.",
      headlineEnd: "Trust.",
      tagline: siteConfig.tagline,
    },
    menu: defaultMenu.map((m) => ({ ...m })),
    showcase: {
      show: true,
      title: "Our Collections",
      subtitle: "Tap a collection to browse the designs.",
      items: siteConfig.showcase.map((s) => ({
        id: randomUUID(),
        name: s.name,
        category: s.category as Category,
        art: s.art as Art,
        image: s.image,
      })),
    },
    updatedAt: new Date(0).toISOString(),
  };
}

function mergeHome(saved: Partial<HomeSettings> | undefined): HomeSettings {
  const d = defaultHome();
  if (!saved) return d;
  const menu = (saved.menu ?? [])
    .filter((m) => MENU_KEYS.includes(m.key))
    // The old "DigiGold" wording is replaced, unless the shop has changed it.
    .map((m) =>
      m.key === "digigold" && m.title === "DigiGold" && m.description === "Explore digital gold."
        ? { ...m, title: "Gold Savings", description: "Save in gold every month." }
        : m,
    );
  for (const m of d.menu) if (!menu.some((x) => x.key === m.key)) menu.push(m);
  return {
    hero: { ...d.hero, ...saved.hero },
    menu,
    showcase: { ...d.showcase, ...saved.showcase },
    updatedAt: saved.updatedAt ?? d.updatedAt,
  };
}

/** Sample pieces with a weight are priced at today's rate; the rest are on enquiry. */
function samplePricing<T extends Piece>(p: T): T {
  return p.weight
    ? { ...p, priceMode: "live", makingPercent: DEFAULT_MAKING[p.metal] }
    : { ...p, priceMode: "enquiry" };
}

/** Starter plans — the shop should set its own terms in the admin panel. */
function defaultPlans(): SchemePlan[] {
  return [
    {
      id: "plan-11-plus-1",
      name: "11 + 1 Jewellery Plan",
      type: "amount",
      months: 11,
      minMonthly: 1000,
      bonusInstalments: 1,
      rateKarat: "22K",
      makingDiscountPercent: 0,
      description: "Pay a fixed amount every month for 11 months. We add the 12th instalment, and you choose jewellery for the full value.",
      active: true,
    },
    {
      id: "plan-gold-weight",
      name: "Gold Weight Plan",
      type: "weight",
      months: 11,
      minMonthly: 500,
      bonusInstalments: 0,
      rateKarat: "22K",
      makingDiscountPercent: 50,
      description: "Every payment is turned into 22K gold at that day's rate, so price rises never reduce your savings. Redeem as jewellery with a discount on making charges.",
      active: true,
    },
  ];
}

function defaults(): Store {
  const now = new Date();
  return {
    home: defaultHome(),
    rates: {
      gold: siteConfig.rates.gold.map((g) => ({ karat: g.karat, price: g.price })),
      silverPerGram: siteConfig.rates.silver,
      silverPerKg: siteConfig.rates.silverPerKg,
      note: siteConfig.rates.note,
      updatedAt: null,
    },
    rateHistory: [],
    contact: {
      phoneDisplay: siteConfig.phoneDisplay,
      whatsappNumber: siteConfig.whatsappNumber,
      whatsappMessage: siteConfig.whatsappMessage,
      instagramHandle: siteConfig.instagramHandle,
      instagramUrl: siteConfig.instagramUrl,
      address: siteConfig.address,
      hours: siteConfig.hours,
    },
    digiGold: {
      enabled: Boolean(siteConfig.digiGold.providerUrl),
      providerName: "",
      providerUrl: siteConfig.digiGold.providerUrl,
      minAmount: 0,
      note: "",
    },
    // Keep the sample order: first item = newest.
    pieces: sampleCatalogue.map((p, i) => {
      const t = new Date(now.getTime() - i * 60_000).toISOString();
      return { ...samplePricing(p), id: randomUUID(), published: true, sample: true, createdAt: t, updatedAt: t };
    }),
    savings: { plans: defaultPlans(), members: [], enrolments: [], terms: { text: DEFAULT_TERMS, updatedAt: "" }, customers: {} },
  };
}

const REDIS_KEY = "bm:store";
const DB_KEY = "store";

/** The saved store, or null if nothing has been saved yet. */
async function readRaw(): Promise<Partial<Store> | null> {
  if (dbEnabled()) {
    const row = await prisma().siteData.findUnique({ where: { key: DB_KEY } });
    return (row?.value as Partial<Store> | undefined) ?? null;
  }
  const r = kv();
  if (r) return await r.getJSON<Partial<Store>>(REDIS_KEY);
  try {
    return JSON.parse(await fs.readFile(STORE_FILE, "utf8")) as Partial<Store>;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

async function readFromDisk(): Promise<Store> {
  const parsed = await readRaw();
  if (!parsed) {
    const d = defaults();
    // Save the starting data. On Vercel without storage, just show the defaults.
    if (dbEnabled() || kv() || !onVercel()) await writeToDisk(d).catch((e) => console.error("Could not save starting data:", e));
    return d;
  }
  return normalise(parsed);
}

/** Fill in anything missing from saved data (older saves, new features). */
function normalise(parsed: Partial<Store>): Store {
  {
    const d = defaults();
    return {
      home: mergeHome(parsed.home),
      rates: { ...d.rates, ...parsed.rates },
      rateHistory: parsed.rateHistory ?? [],
      contact: { ...d.contact, ...parsed.contact },
      digiGold: { ...d.digiGold, ...parsed.digiGold },
      // Samples saved before prices existed get today's-rate pricing.
      pieces: (parsed.pieces ?? d.pieces).map((p) => (p.sample && !p.priceMode ? samplePricing(p) : p)),
      savings: {
        plans: parsed.savings?.plans ?? d.savings.plans,
        members: parsed.savings?.members ?? [],
        enrolments: parsed.savings?.enrolments ?? [],
        terms: parsed.savings?.terms ?? d.savings.terms,
        customers: parsed.savings?.customers ?? {},
      },
    };
  }
}

async function writeToDisk(store: Store) {
  if (dbEnabled()) {
    const value = store as unknown as Prisma.InputJsonValue;
    await prisma().siteData.upsert({ where: { key: DB_KEY }, create: { key: DB_KEY, value }, update: { value } });
    return;
  }
  const r = kv();
  if (r) {
    await r.setJSON(REDIS_KEY, store);
    return;
  }
  if (onVercel()) throw new StorageNotConfiguredError();
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tmp, STORE_FILE);
}

/** Read the store (deduplicated within one request). */
export const getStore = cache(readFromDisk);

// Serialise writes so two admin saves can never interleave.
let queue: Promise<unknown> = Promise.resolve();

/** Apply a change to the latest store on disk and save it. */
export function updateStore<T>(fn: (store: Store) => T | Promise<T>): Promise<T> {
  if (dbEnabled()) return updateInDatabase(fn);
  const run = queue.then(async () => {
    const store = await readFromDisk();
    const result = await fn(store);
    await writeToDisk(store);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

/**
 * Database version: the row is locked (SELECT … FOR UPDATE) for the whole
 * change, so saves from different servers or staff can never overwrite each other.
 */
async function updateInDatabase<T>(fn: (store: Store) => T | Promise<T>): Promise<T> {
  return prisma().$transaction(
    async (tx) => {
      await tx.$executeRaw`INSERT INTO "SiteData" ("key", "value", "updatedAt") VALUES (${DB_KEY}, '{}'::jsonb, now()) ON CONFLICT ("key") DO NOTHING`;
      const rows = await tx.$queryRaw<{ value: Partial<Store> }[]>`SELECT "value" FROM "SiteData" WHERE "key" = ${DB_KEY} FOR UPDATE`;
      const store = normalise(rows[0]?.value ?? {});
      const result = await fn(store);
      const value = store as unknown as Prisma.InputJsonValue;
      await tx.siteData.update({ where: { key: DB_KEY }, data: { value } });
      return result;
    },
    { timeout: 20_000, maxWait: 10_000 },
  );
}

/* ── Read helpers for the public site ───────────────────── */

export async function getRates() {
  return (await getStore()).rates;
}

export async function getContact() {
  return (await getStore()).contact;
}

export async function getPublishedPieces() {
  return (await getStore()).pieces.filter((p) => p.published);
}

export async function getPublishedPiece(slug: string) {
  return (await getPublishedPieces()).find((p) => p.slug === slug);
}

export async function getHome() {
  return (await getStore()).home;
}
