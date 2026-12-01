"use server";

import { redirect } from "next/navigation";
import {
  LOCK_MINUTES,
  MAX_ATTEMPTS,
  currentCustomer,
  customerLoginAvailable,
  endCustomerSession,
  hashPin,
  isWeakPin,
  startCustomerSession,
  verifyPin,
} from "@/lib/customer-auth";
import { normalisePhone } from "@/lib/savings-calc";
import { getStore, updateStore } from "@/lib/store";

export type CustomerFormState = { ok?: boolean; message?: string; errors?: Record<string, string> } | undefined;

const GENERIC = "Mobile number or PIN is incorrect.";

export async function customerLogin(_prev: CustomerFormState, fd: FormData): Promise<CustomerFormState> {
  if (!customerLoginAvailable()) return { message: "Customer login is not available yet. Please contact the showroom." };
  const phone = normalisePhone(String(fd.get("phone") ?? ""));
  const pin = String(fd.get("pin") ?? "").trim();
  if (!phone) return { errors: { phone: "Enter your 10-digit mobile number." } };
  if (!/^\d{4,6}$/.test(pin)) return { errors: { pin: "Enter your 4-digit PIN." } };

  const auth = (await getStore()).savings.customers[phone];
  if (auth?.lockedUntil && auth.lockedUntil > new Date().toISOString()) {
    const until = new Date(auth.lockedUntil).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
    return { message: `Too many wrong PINs. Please try again after ${until}, or ask us to reset your PIN.` };
  }

  const ok = verifyPin(pin, auth?.pinHash); // always runs, so timing doesn't reveal which numbers exist
  if (!ok) {
    if (auth) {
      await updateStore((s) => {
        const a = s.savings.customers[phone];
        if (!a) return;
        a.failedAttempts = (a.failedAttempts ?? 0) + 1;
        if (a.failedAttempts >= MAX_ATTEMPTS) {
          a.lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString();
          a.failedAttempts = 0;
        }
      });
    }
    await new Promise((r) => setTimeout(r, 600));
    return { message: GENERIC };
  }

  await updateStore((s) => {
    const a = s.savings.customers[phone];
    if (a) {
      a.failedAttempts = 0;
      a.lockedUntil = undefined;
      a.lastLoginAt = new Date().toISOString();
    }
  });
  await startCustomerSession(phone, auth!.pinSetAt);
  redirect("/account");
}

export async function customerLogout() {
  await endCustomerSession();
  redirect("/account/login");
}

export async function changePin(_prev: CustomerFormState, fd: FormData): Promise<CustomerFormState> {
  const phone = await currentCustomer();
  if (!phone) redirect("/account/login");
  const current = String(fd.get("current") ?? "").trim();
  const next = String(fd.get("next") ?? "").trim();
  const confirm = String(fd.get("confirm") ?? "").trim();

  const errors: Record<string, string> = {};
  if (!/^\d{4}$/.test(next)) errors.next = "Your new PIN must be 4 digits.";
  else if (isWeakPin(next)) errors.next = "Choose a PIN that is harder to guess.";
  if (next !== confirm) errors.confirm = "The two PINs don't match.";
  const auth = (await getStore()).savings.customers[phone];
  if (!verifyPin(current, auth?.pinHash)) errors.current = "Your current PIN is incorrect.";
  if (Object.keys(errors).length) return { errors };

  const pinSetAt = new Date().toISOString();
  await updateStore((s) => {
    const a = s.savings.customers[phone];
    if (a) Object.assign(a, { pinHash: hashPin(next), pinSetAt, failedAttempts: 0, lockedUntil: undefined });
  });
  await startCustomerSession(phone, pinSetAt); // other devices are signed out
  return { ok: true, message: "Your PIN has been changed." };
}
