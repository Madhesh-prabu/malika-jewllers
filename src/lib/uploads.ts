import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { blobEnabled, cloudinaryEnabled, onVercel, StorageNotConfiguredError } from "@/lib/backend";
import { UPLOAD_DIR } from "@/lib/store";

/**
 * Product and collection photos. Saved to (first one configured):
 *   Cloudinary   — CLOUDINARY_URL (or CLOUDINARY_CLOUD_NAME + _API_KEY + _API_SECRET)
 *   Vercel Blob  — BLOB_READ_WRITE_TOKEN
 *   local files  — /data/uploads (your own computer)
 */

/** Vercel accepts request bodies up to ~4.5 MB, so photos are capped at 4 MB everywhere. */
export const MAX_UPLOAD = 4 * 1024 * 1024;

const FOLDER = "bm-mallika";
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

function detectImage(buf: Buffer): keyof typeof TYPES | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname;
  } catch {
    return "";
  }
};
const isBlobUrl = (u: string) => hostOf(u).endsWith(".public.blob.vercel-storage.com");
const isCloudinaryUrl = (u: string) => hostOf(u) === "res.cloudinary.com";

let configured = false;
function setupCloudinary() {
  if (configured) return;
  // CLOUDINARY_URL is read automatically; the separate variables are set here.
  if (!process.env.CLOUDINARY_URL)
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  cloudinary.config({ secure: true });
  configured = true;
}

function uploadToCloudinary(buf: Buffer, id: string): Promise<UploadApiResponse> {
  setupCloudinary();
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: FOLDER, public_id: id, resource_type: "image", overwrite: false }, (err, res) =>
        err || !res ? reject(err ?? new Error("Upload failed")) : resolve(res),
      )
      .end(buf);
  });
}

/** "https://res.cloudinary.com/<cloud>/image/upload/v123/bm-mallika/<id>.jpg" → "bm-mallika/<id>" */
function cloudinaryPublicId(url: string) {
  const m = new RegExp(`/image/upload/(?:[^/]+/)*?(?:v\\d+/)?(${FOLDER}/[a-f0-9-]{36})\\.[a-z]+$`).exec(url);
  return m?.[1] ?? null;
}

/** Save a photo; returns the URL to store. Checks the file really is an image. */
export async function saveUpload(file: File): Promise<string> {
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectImage(buf);
  if (!ext) throw new Error("Photo must be a JPG, PNG or WebP image.");
  const id = randomUUID();

  if (cloudinaryEnabled()) {
    const res = await uploadToCloudinary(buf, id);
    // f_auto,q_auto: Cloudinary serves a smaller WebP/AVIF automatically.
    return res.secure_url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
  }
  if (blobEnabled()) {
    const blob = await put(`uploads/${id}.${ext}`, buf, { access: "public", contentType: TYPES[ext], addRandomSuffix: false });
    return blob.url;
  }
  if (onVercel()) throw new StorageNotConfiguredError();
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, `${id}.${ext}`), buf);
  return `/api/uploads/${id}.${ext}`;
}

/** Delete a photo saved by saveUpload (anything else is ignored). */
export async function removeUpload(image: string) {
  if (isCloudinaryUrl(image)) {
    const publicId = cloudinaryPublicId(image);
    if (publicId && cloudinaryEnabled()) {
      setupCloudinary();
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" }).catch(() => undefined);
    }
    return;
  }
  if (isBlobUrl(image)) {
    if (blobEnabled()) await del(image).catch(() => undefined);
    return;
  }
  const m = /^\/api\/uploads\/([a-f0-9-]{36}\.(?:jpg|png|webp))$/.exec(image);
  if (m) await fs.rm(path.join(UPLOAD_DIR, m[1]), { force: true });
}
