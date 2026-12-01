"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  categories,
  purityOptions,
  type Art,
  type Availability,
  type Category,
  type Metal,
  type PriceMode,
  type Purity,
} from "@/config/catalogue";
import { endSession, passwordMatches, requireAdmin, startSession } from "@/lib/auth";
import { MENU_KEYS, updateStore, type StoredPiece } from "@/lib/store";
import { MAX_UPLOAD, removeUpload, saveUpload } from "@/lib/uploads";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

const ARTS: Art[] = ["necklace", "bangles", "jimikki", "ring", "chain", "pendant", "stud", "anklet", "mogappu"];

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function money(fd: FormData, k: string, errors: Record<string, string>, label: string) {
  const raw = str(fd, k).replace(/[₹,\s]/g, "");
  const n = Number(raw);
  if (!raw || !Number.isFinite(n) || n <= 0 || n > 100_000_000) {
    errors[k] = `Enter a valid ${label}.`;
    return 0;
  }
  return Math.round(n * 100) / 100;
}

function refreshSite() {
  revalidatePath("/", "layout");
}

/* ── Auth ───────────────────────────────────────────────── */

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password") ?? "");
  if (!passwordMatches(password)) {
    // Slow down guessing.
    await new Promise((r) => setTimeout(r, 900));
    return { message: "Incorrect password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ── Daily rates ────────────────────────────────────────── */

export async function saveRates(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};

  const karats = fd.getAll("karat").map((k) => String(k));
  const gold = karats.map((karat) => ({
    karat,
    price: money(fd, `gold_${karat}`, errors, `${karat} gold rate`),
  }));
  const silverPerGram = money(fd, "silverPerGram", errors, "silver rate per gram");
  const silverPerKg = money(fd, "silverPerKg", errors, "silver rate per kg");
  const note = str(fd, "note").slice(0, 80);

  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted rates." };

  const at = new Date().toISOString();
  await updateStore((s) => {
    s.rates = { gold, silverPerGram, silverPerKg, note: note || "Indicative rates", updatedAt: at };
    s.rateHistory = [{ at, gold, silverPerGram, silverPerKg }, ...s.rateHistory].slice(0, 60);
  });
  refreshSite();
  return { ok: true, message: "Rates updated on the website." };
}

/* ── Products ───────────────────────────────────────────── */

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "piece"
  );
}

export async function savePiece(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};

  const id = str(fd, "id");
  const name = str(fd, "name").slice(0, 80);
  const code = str(fd, "code").toUpperCase().slice(0, 30);
  const category = str(fd, "category") as Category;
  const metal = str(fd, "metal") as Metal;
  const purity = str(fd, "purity") as Purity;
  const availability = str(fd, "availability") as Availability;
  const art = str(fd, "art") as Art;
  const description = str(fd, "description").slice(0, 600);
  const weightRaw = str(fd, "weight");
  const weight = weightRaw ? Number(weightRaw) : undefined;
  const published = fd.get("published") === "on";
  const sample = fd.get("sample") === "on";
  const removeImage = fd.get("removeImage") === "on";
  const file = fd.get("image");

  if (!name) errors.name = "Name is required.";
  if (!code) errors.code = "Product code is required.";
  if (!categories.includes(category)) errors.category = "Choose a category.";
  if (metal !== "Gold" && metal !== "Silver") errors.metal = "Choose a metal.";
  if (!purityOptions.includes(purity)) errors.purity = "Choose a purity.";
  else if (metal === "Gold" && !["24K", "22K", "18K"].includes(purity))
    errors.purity = "Gold purity must be 24K, 22K or 18K.";
  else if (metal === "Silver" && !["925", "999"].includes(purity))
    errors.purity = "Silver purity must be 925 or 999.";
  if (availability !== "showroom" && availability !== "order") errors.availability = "Choose availability.";
  if (!ARTS.includes(art)) errors.art = "Choose an illustration.";
  if (weight !== undefined && (!Number.isFinite(weight) || weight <= 0 || weight > 100000))
    errors.weight = "Enter the weight in grams, or leave it empty.";

  const priceMode = str(fd, "priceMode") as PriceMode;
  const priceRaw = str(fd, "price").replace(/[₹,\s]/g, "");
  const makingRaw = str(fd, "makingPercent").replace(/[%\s]/g, "");
  const price = priceRaw ? Number(priceRaw) : undefined;
  const makingPercent = makingRaw ? Number(makingRaw) : undefined;
  if (!["live", "fixed", "enquiry"].includes(priceMode)) errors.priceMode = "Choose how the price is shown.";
  if (priceMode === "fixed" && (!price || !Number.isFinite(price) || price <= 0 || price > 1_000_000_000))
    errors.price = "Enter the selling price in ₹.";
  if (priceMode === "live") {
    if (weight === undefined) errors.weight = "Weight is needed to calculate the price from today's rate.";
    if (makingPercent === undefined || !Number.isFinite(makingPercent) || makingPercent < 0 || makingPercent > 100)
      errors.makingPercent = "Enter making charges between 0 and 100%.";
  }

  const hasFile = file instanceof File && file.size > 0;
  if (hasFile && file.size > MAX_UPLOAD) errors.image = "Photo must be 4 MB or smaller.";

  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  let uploaded: string | null = null;
  if (hasFile) {
    try {
      uploaded = await saveUpload(file as File);
    } catch (e) {
      return { errors: { image: (e as Error).message }, message: "Please fix the highlighted fields." };
    }
  }

  let oldImageToRemove: string | null = null;
  const result = await updateStore((s) => {
    if (s.pieces.some((p) => p.code === code && p.id !== id)) return "code-taken" as const;

    const now = new Date().toISOString();
    const existing = id ? s.pieces.find((p) => p.id === id) : undefined;
    if (id && !existing) return "missing" as const;

    let slug = existing?.name === name ? existing.slug : slugify(name);
    if (s.pieces.some((p) => p.slug === slug && p.id !== id)) slug = `${slug}-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    let image = existing?.image ?? "";
    if (uploaded || removeImage) {
      oldImageToRemove = image || null;
      image = uploaded ?? "";
    }

    const piece: StoredPiece = {
      id: existing?.id ?? randomUUID(),
      code,
      slug,
      name,
      category,
      metal,
      purity,
      weight,
      availability,
      art,
      image,
      description,
      priceMode,
      price: priceMode === "fixed" ? price : undefined,
      // Kept even when not used, so switching back to "today's rate" remembers it.
      makingPercent:
        makingPercent !== undefined && Number.isFinite(makingPercent) && makingPercent >= 0 && makingPercent <= 100
          ? makingPercent
          : existing?.makingPercent,
      published,
      sample,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    if (existing) s.pieces[s.pieces.indexOf(existing)] = piece;
    else s.pieces.unshift(piece);
    return "ok" as const;
  });

  if (result !== "ok") {
    if (uploaded) await removeUpload(uploaded);
    return result === "code-taken"
      ? { errors: { code: "Another product already uses this code." }, message: "Please fix the highlighted fields." }
      : { message: "This product no longer exists." };
  }
  if (oldImageToRemove) await removeUpload(oldImageToRemove);

  refreshSite();
  redirect(`/admin/products?saved=${encodeURIComponent(name)}`);
}

export async function deletePiece(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const image = await updateStore((s) => {
    const p = s.pieces.find((x) => x.id === id);
    s.pieces = s.pieces.filter((x) => x.id !== id);
    return p?.image ?? "";
  });
  if (image) await removeUpload(image);
  refreshSite();
  revalidatePath("/admin/products");
}

export async function togglePublished(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateStore((s) => {
    const p = s.pieces.find((x) => x.id === id);
    if (p) {
      p.published = !p.published;
      p.updatedAt = new Date().toISOString();
    }
  });
  refreshSite();
  revalidatePath("/admin/products");
}

export async function deleteAllSamples() {
  await requireAdmin();
  const images = await updateStore((s) => {
    const samples = s.pieces.filter((p) => p.sample);
    s.pieces = s.pieces.filter((p) => !p.sample);
    return samples.map((p) => p.image).filter(Boolean);
  });
  await Promise.all(images.map(removeUpload));
  refreshSite();
  revalidatePath("/admin/products");
}

/* ── DigiGold ───────────────────────────────────────────── */

function validUrl(u: string) {
  try {
    const url = new URL(u);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function saveDigiGold(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const enabled = fd.get("enabled") === "on";
  const providerName = str(fd, "providerName").slice(0, 60);
  const providerUrl = str(fd, "providerUrl");
  const minRaw = str(fd, "minAmount").replace(/[₹,\s]/g, "");
  const minAmount = minRaw ? Number(minRaw) : 0;
  const note = str(fd, "note").slice(0, 300);

  if (providerUrl && !validUrl(providerUrl)) errors.providerUrl = "Enter a full link starting with https://";
  if (enabled && !providerUrl) errors.providerUrl = "Add the provider link to switch online DigiGold on.";
  if (!Number.isFinite(minAmount) || minAmount < 0) errors.minAmount = "Enter an amount in ₹, or leave it empty.";
  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  await updateStore((s) => {
    s.digiGold = { enabled, providerName, providerUrl, minAmount, note };
  });
  refreshSite();
  return { ok: true, message: "DigiGold settings saved." };
}

/* ── Contact & showroom ─────────────────────────────────── */

export async function saveContact(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const phoneDisplay = str(fd, "phoneDisplay").slice(0, 30);
  const whatsappNumber = str(fd, "whatsappNumber").replace(/\D/g, "");
  const whatsappMessage = str(fd, "whatsappMessage").slice(0, 200);
  const instagramHandle = str(fd, "instagramHandle").replace(/^@/, "").slice(0, 40);
  const instagramUrl = str(fd, "instagramUrl");
  const address = str(fd, "address").slice(0, 200);
  const hours = str(fd, "hours").slice(0, 120);

  if (!phoneDisplay) errors.phoneDisplay = "Phone number is required.";
  if (whatsappNumber.length < 10 || whatsappNumber.length > 15)
    errors.whatsappNumber = "Enter the number with country code, e.g. 919865683344.";
  if (!instagramUrl || !validUrl(instagramUrl)) errors.instagramUrl = "Enter the full Instagram link.";
  if (!address) errors.address = "Address is required.";
  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  await updateStore((s) => {
    s.contact = { phoneDisplay, whatsappNumber, whatsappMessage, instagramHandle, instagramUrl, address, hours };
  });
  refreshSite();
  return { ok: true, message: "Contact details saved." };
}

/* ── Home page ──────────────────────────────────────────── */

function homeSaved(section: string): never {
  refreshSite();
  revalidatePath("/admin/home");
  redirect(`/admin/home?saved=${section}#${section}`);
}

export async function saveHero(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const hero = {
    show: fd.get("show") === "on",
    greetingTamil: str(fd, "greetingTamil").slice(0, 40),
    greeting: str(fd, "greeting").slice(0, 40),
    headlineStart: str(fd, "headlineStart").slice(0, 40),
    headlineEmphasis: str(fd, "headlineEmphasis").slice(0, 40),
    headlineEnd: str(fd, "headlineEnd").slice(0, 40),
    tagline: str(fd, "tagline").slice(0, 140),
  };
  if (!hero.headlineStart && !hero.headlineEmphasis && !hero.headlineEnd)
    return { errors: { headlineStart: "Enter at least one word of the headline." }, message: "Please fix the highlighted fields." };

  await updateStore((s) => {
    s.home.hero = hero;
    s.home.updatedAt = new Date().toISOString();
  });
  homeSaved("hero");
}

export async function saveMenu(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const items = MENU_KEYS.map((key) => {
    const title = str(fd, `title_${key}`).slice(0, 40);
    if (!title) errors[`title_${key}`] = "Title is required.";
    return {
      key,
      title,
      description: str(fd, `description_${key}`).slice(0, 80),
      cta: str(fd, `cta_${key}`).slice(0, 20) || "Open",
      visible: fd.get(`visible_${key}`) === "on",
      position: Number(str(fd, `position_${key}`)) || 99,
      original: Number(str(fd, `orig_${key}`)) || 99,
    };
  });
  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  // Sort by chosen position; on a tie the card that was moved goes first,
  // otherwise the previous order is kept.
  const moved = (x: (typeof items)[number]) => (x.position !== x.original ? 1 : 0);
  items.sort((a, b) => a.position - b.position || moved(b) - moved(a) || a.original - b.original);
  await updateStore((s) => {
    s.home.menu = items.map(({ position: _p, original: _o, ...m }) => m);
    s.home.updatedAt = new Date().toISOString();
  });
  homeSaved("menu");
}

export async function saveShowcase(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const rows = Math.min(Number(str(fd, "rows")) || 0, 8);

  type Row = { id: string; name: string; category: Category; art: Art; file: File | null; removeImage: boolean };
  const parsed: Row[] = [];
  for (let i = 0; i < rows; i++) {
    if (fd.get(`delete_${i}`) === "on") continue;
    const name = str(fd, `name_${i}`).slice(0, 30);
    const id = str(fd, `id_${i}`);
    const f = fd.get(`image_${i}`);
    const file = f instanceof File && f.size > 0 ? f : null;
    if (!name) {
      if (id || file) errors[`name_${i}`] = "Name is required (or tick “Remove card”).";
      continue; // an untouched blank row
    }
    const category = str(fd, `category_${i}`) as Category;
    const art = str(fd, `art_${i}`) as Art;
    if (!categories.includes(category)) errors[`category_${i}`] = "Choose a category.";
    if (!ARTS.includes(art)) errors[`art_${i}`] = "Choose an illustration.";
    if (file && file.size > MAX_UPLOAD) errors[`image_${i}`] = "Photo must be 4 MB or smaller.";
    parsed.push({ id, name, category, art, file, removeImage: fd.get(`removeImage_${i}`) === "on" });
  }
  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  // Save new photos first.
  const uploads = new Map<number, string>();
  try {
    for (const [i, r] of parsed.entries()) if (r.file) uploads.set(i, await saveUpload(r.file));
  } catch (e) {
    await Promise.all([...uploads.values()].map(removeUpload));
    return { message: (e as Error).message };
  }

  const removed = await updateStore((s) => {
    const before = s.home.showcase.items;
    const items = parsed.map((r, i) => {
      const old = before.find((x) => x.id === r.id);
      let image = old?.image ?? "";
      if (uploads.has(i)) image = uploads.get(i)!;
      else if (r.removeImage) image = "";
      return { id: old?.id ?? randomUUID(), name: r.name, category: r.category, art: r.art, image };
    });
    const kept = new Set(items.map((x) => x.image));
    s.home.showcase = {
      show: fd.get("show") === "on",
      title: str(fd, "title").slice(0, 60) || "Our Collections",
      subtitle: str(fd, "subtitle").slice(0, 120),
      items,
    };
    s.home.updatedAt = new Date().toISOString();
    return before.map((x) => x.image).filter((img) => img && !kept.has(img));
  });
  await Promise.all(removed.map(removeUpload));
  homeSaved("showcase");
}
