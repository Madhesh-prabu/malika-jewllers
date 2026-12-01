"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { normalisePhone } from "@/lib/savings-calc";
import { updateStore } from "@/lib/store";

export type EnrolState =
  | { ok: true; whatsappText: string }
  | { ok: false; message: string; errors?: Record<string, string> }
  | undefined;

// Simple in-memory limit: 5 enrolment requests per IP per hour.
const recent = new Map<string, number[]>();

export async function enrol(_prev: EnrolState, fd: FormData): Promise<EnrolState> {
  // Honeypot: real people never fill this hidden field.
  if (String(fd.get("company") ?? "")) return { ok: false, message: "Could not send. Please try WhatsApp." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (times.length >= 5) return { ok: false, message: "Too many requests. Please message us on WhatsApp." };

  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  const phone = normalisePhone(String(fd.get("phone") ?? ""));
  const planId = String(fd.get("planId") ?? "");
  const monthlyAmount = Number(String(fd.get("monthlyAmount") ?? "").replace(/[₹,\s]/g, ""));
  const message = String(fd.get("message") ?? "").trim().slice(0, 300);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!phone) errors.phone = "Enter a 10-digit mobile number.";
  if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) errors.monthlyAmount = "Enter the monthly amount.";
  if (fd.get("terms") !== "on") errors.terms = "Please read and accept the Scheme Terms.";

  const result = await updateStore((s) => {
    const plan = s.savings.plans.find((p) => p.id === planId && p.active);
    if (!plan) errors.planId = "Choose a plan.";
    else if (monthlyAmount < plan.minMonthly)
      errors.monthlyAmount = `The minimum for this plan is ₹${plan.minMonthly.toLocaleString("en-IN")} a month.`;
    if (Object.keys(errors).length) return null;
    s.savings.enrolments.unshift({
      id: randomUUID(),
      name,
      phone: phone!,
      planId,
      monthlyAmount,
      message,
      status: "new",
      termsAccepted: true,
      createdAt: new Date().toISOString(),
    });
    s.savings.enrolments = s.savings.enrolments.slice(0, 500);
    return plan!;
  });

  if (!result) return { ok: false, message: "Please check the highlighted fields.", errors };
  times.push(now);
  recent.set(ip, times);
  revalidatePath("/admin/savings");

  return {
    ok: true,
    whatsappText:
      `Hello, I would like to join the ${result.name}.\n` +
      `Name: ${name}\nMobile: ${phone!.slice(2)}\nMonthly amount: ₹${monthlyAmount.toLocaleString("en-IN")}` +
      (message ? `\n${message}` : ""),
  };
}
