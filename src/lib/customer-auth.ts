import "server-only";
import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getStore } from "@/lib/store";

/**
 * Customer login for Gold Savings Scheme members: mobile number + 4-digit PIN
 * (older 6-digit PINs still work).
 *
 * - The shop creates the PIN in the admin panel; only a scrypt hash is stored.
 * - The session cookie holds "phone.expiry.signature". The signature also
 *   covers the time the PIN was set, so changing a PIN signs out every device.
 * - After 5 wrong PINs the number is locked for 15 minutes.
 */

const COOKIE = "bm_customer";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  return s ? `bm-mallika-customer:${s}` : null;
}

/** Customer login needs the same secret as the admin panel. */
export const customerLoginAvailable = () => Boolean(secret());

export function hashPin(pin: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pin, salt, 32).toString("hex")}`;
}

const DUMMY = hashPin("000000");

export function verifyPin(pin: string, stored: string | undefined) {
  const [salt, hash] = (stored ?? DUMMY).split(":");
  const got = scryptSync(pin, salt, 32);
  const ok = timingSafeEqual(got, Buffer.from(hash, "hex"));
  return Boolean(stored) && ok;
}

export function newPin() {
  // Avoid PINs that are easy to guess (all the same digit, or 123456-style runs).
  for (;;) {
    const pin = String(randomInt(0, 10_000)).padStart(4, "0");
    if (!isWeakPin(pin)) return pin;
  }
}

export function isWeakPin(pin: string) {
  if (/^(\d)\1+$/.test(pin)) return true; // 1111, 0000…
  if (/^(19|20)\d\d$/.test(pin) && pin.length === 4) return true; // years are easy to guess
  const up = "0123456789012345";
  const down = "9876543210987654";
  return up.includes(pin) || down.includes(pin);
}

function sign(value: string) {
  return createHmac("sha256", secret()!).update(value).digest("base64url");
}

export async function startCustomerSession(phone: string, pinSetAt: string) {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${phone}.${exp}.${sign(`${phone}|${exp}|${pinSetAt}`)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.ADMIN_INSECURE_COOKIE !== "1",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endCustomerSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in customer's mobile number ("91XXXXXXXXXX"), or null. */
export async function currentCustomer(): Promise<string | null> {
  if (!secret()) return null;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const [phone, exp, sig] = value.split(".");
  if (!phone || !exp || !sig || Number(exp) < Date.now() / 1000) return null;
  const auth = (await getStore()).savings.customers[phone];
  if (!auth) return null;
  const expected = sign(`${phone}|${exp}|${auth.pinSetAt}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? phone : null;
}
