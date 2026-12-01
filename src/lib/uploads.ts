import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { blobEnabled, onVercel, StorageNotConfiguredError } from "@/lib/backend";
import { UPLOAD_DIR } from "@/lib/store";

/** Vercel accepts request bodies up to ~4.5 MB, so photos are capped at 4 MB everywhere. */
export const MAX_UPLOAD = 4 * 1024 * 1024;

const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

function detectImage(buf: Buffer): keyof typeof TYPES | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

const isBlobUrl = (u: string) => {
  try {
    return new URL(u).hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
};

/** Save a photo; returns the URL to store. Checks the file really is an image. */
export async function saveUpload(file: File): Promise<string> {
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectImage(buf);
  if (!ext) throw new Error("Photo must be a JPG, PNG or WebP image.");
  const name = `${randomUUID()}.${ext}`;

  if (blobEnabled()) {
    const blob = await put(`uploads/${name}`, buf, { access: "public", contentType: TYPES[ext], addRandomSuffix: false });
    return blob.url;
  }
  if (onVercel()) throw new StorageNotConfiguredError();
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/api/uploads/${name}`;
}

/** Delete a photo saved by saveUpload (anything else is ignored). */
export async function removeUpload(image: string) {
  if (isBlobUrl(image)) {
    if (blobEnabled()) await del(image).catch(() => undefined);
    return;
  }
  const m = /^\/api\/uploads\/([a-f0-9-]{36}\.(?:jpg|png|webp))$/.exec(image);
  if (m) await fs.rm(path.join(UPLOAD_DIR, m[1]), { force: true });
}

/** Photos we host ourselves skip the image optimiser (they are already sized). */
export const isUploaded = (src: string) => src.startsWith("/api/uploads/") || isBlobUrl(src);
