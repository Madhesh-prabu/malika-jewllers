"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { hashPin, newPin } from "@/lib/customer-auth";
import { addDemoCustomers, removeDemoCustomers } from "@/lib/demo-customers";
import { WELCOME_COOKIE } from "@/lib/savings-calc";
import {
  CASH_LIMIT,
  MAX_PLAN_MONTHS,
  PAN_PATTERN,
  normalisePhone,
  roundGrams,
  type EnrolmentStatus,
  type MemberStatus,
  type PaymentMethod,
  type PlanType,
} from "@/lib/savings-calc";
import { updateStore } from "@/lib/store";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => {
  const raw = str(fd, k).replace(/[₹,%\s]/g, "");
  return raw ? Number(raw) : NaN;
};
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

function refresh() {
  revalidatePath("/admin/savings", "layout");
  revalidatePath("/gold-savings", "layout");
}

/* ── Plans ──────────────────────────────────────────────── */

export async function savePlan(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const id = str(fd, "id");
  const name = str(fd, "name").slice(0, 60);
  const type = str(fd, "type") as PlanType;
  const months = num(fd, "months");
  const minMonthly = num(fd, "minMonthly");
  const bonusInstalments = type === "amount" ? num(fd, "bonusInstalments") : 0;
  const rateKarat = str(fd, "rateKarat") === "24K" ? "24K" : "22K";
  const makingDiscountPercent = type === "weight" ? (num(fd, "makingDiscountPercent") || 0) : 0;
  const description = str(fd, "description").slice(0, 400);
  const active = fd.get("active") === "on";

  if (!name) errors.name = "Name is required.";
  if (type !== "amount" && type !== "weight") errors.type = "Choose a plan type.";
  if (!Number.isInteger(months) || months < 1 || months > MAX_PLAN_MONTHS)
    errors.months = `Enter 1–${MAX_PLAN_MONTHS} months, so the jewellery is bought within 12 months of the first payment.`;
  if (!Number.isFinite(minMonthly) || minMonthly < 100) errors.minMonthly = "Enter at least ₹100.";
  if (type === "amount" && (!Number.isInteger(bonusInstalments) || bonusInstalments < 0 || bonusInstalments > 6))
    errors.bonusInstalments = "Enter 0–6 bonus instalments.";
  if (makingDiscountPercent < 0 || makingDiscountPercent > 100) errors.makingDiscountPercent = "Enter 0–100%.";
  if (Object.keys(errors).length) return { errors, message: "Please fix the highlighted fields." };

  await updateStore((s) => {
    const plan = {
      id: id || randomUUID(),
      name,
      type,
      months,
      minMonthly,
      bonusInstalments,
      rateKarat,
      makingDiscountPercent,
      description,
      active,
    } as const;
    const i = s.savings.plans.findIndex((p) => p.id === id);
    if (i >= 0) s.savings.plans[i] = plan;
    else s.savings.plans.push(plan);
  });
  refresh();
  redirect("/admin/savings/plans?saved=1");
}

export async function deletePlan(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateStore((s) => {
    // Plans with members are kept (switch them off instead).
    if (s.savings.members.some((m) => m.planId === id)) return;
    s.savings.plans = s.savings.plans.filter((p) => p.id !== id);
  });
  refresh();
}

/* ── Members ────────────────────────────────────────────── */

export async function saveMember(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const id = str(fd, "id");
  const name = str(fd, "name").slice(0, 60);
  const phone = normalisePhone(str(fd, "phone"));
  const planId = str(fd, "planId");
  const monthlyAmount = num(fd, "monthlyAmount");
  const startDate = str(fd, "startDate");
  const status = (str(fd, "status") || "active") as MemberStatus;
  const notes = str(fd, "notes").slice(0, 500);
  const pan = str(fd, "pan").toUpperCase().replace(/\s/g, "");
  const enrolmentId = str(fd, "enrolmentId");

  if (name.length < 2) errors.name = "Name is required.";
  if (!phone) errors.phone = "Enter a 10-digit mobile number.";
  if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) errors.monthlyAmount = "Enter the monthly amount.";
  if (!isDate(startDate)) errors.startDate = "Choose the start date.";
  if (!["active", "completed", "redeemed", "closed"].includes(status)) errors.status = "Choose a status.";
  if (pan && !PAN_PATTERN.test(pan)) errors.pan = "PAN should look like ABCDE1234F.";

  let welcomePin: string | undefined;
  const memberId = await updateStore((s) => {
    const plan = s.savings.plans.find((p) => p.id === planId);
    if (!plan) errors.planId = "Choose a plan.";
    else if (monthlyAmount < plan.minMonthly)
      errors.monthlyAmount = `The plan minimum is ₹${plan.minMonthly.toLocaleString("en-IN")}.`;
    if (Object.keys(errors).length) return null;

    const existing = s.savings.members.find((m) => m.id === id);
    if (existing) {
      const oldPhone = existing.phone;
      if (oldPhone !== phone && s.savings.customers[oldPhone] && !s.savings.customers[phone!]) {
        // Move the login to the new number (only if no other plan still uses the old one).
        s.savings.customers[phone!] = s.savings.customers[oldPhone];
        if (!s.savings.members.some((m) => m.id !== existing.id && m.phone === oldPhone)) delete s.savings.customers[oldPhone];
      }
      Object.assign(existing, { name, phone: phone!, planId, monthlyAmount, startDate, status, notes, pan: pan || undefined });
      return existing.id;
    }
    const member = {
      id: randomUUID(),
      passbookToken: randomBytes(18).toString("base64url"),
      name,
      phone: phone!,
      planId,
      monthlyAmount,
      startDate,
      status,
      pan: pan || undefined,
      notes,
      payments: [],
      createdAt: new Date().toISOString(),
    };
    const enr = s.savings.enrolments.find((e) => e.id === enrolmentId);
    s.savings.members.unshift(enr?.sample ? { ...member, sample: true } : member);
    if (enr) {
      enr.status = "enrolled";
      enr.memberId = member.id;
    }
    // New customers get a login PIN straight away (existing customers keep theirs).
    if (!s.savings.customers[member.phone]) {
      welcomePin = newPin();
      s.savings.customers[member.phone] = { pinHash: hashPin(welcomePin), pinSetAt: new Date().toISOString(), failedAttempts: 0 };
    }
    return member.id;
  });

  if (!memberId) return { errors, message: "Please fix the highlighted fields." };
  if (!id) {
    // Show the welcome message (with the new PIN, if one was made) once on the member page.
    (await cookies()).set(WELCOME_COOKIE, `${memberId}.${welcomePin ?? ""}`, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production" && process.env.ADMIN_INSECURE_COOKIE !== "1",
      path: "/admin",
      maxAge: 600,
    });
  }
  refresh();
  redirect(`/admin/savings/members/${memberId}?saved=1`);
}

export async function deleteMember(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateStore((s) => {
    const gone = s.savings.members.find((m) => m.id === id);
    s.savings.members = s.savings.members.filter((m) => m.id !== id);
    // Remove their login too, unless another plan uses the same mobile number.
    if (gone && !s.savings.members.some((m) => m.phone === gone.phone)) delete s.savings.customers[gone.phone];
  });
  refresh();
  redirect("/admin/savings?deleted=1");
}

export async function newPassbookLink(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  await updateStore((s) => {
    const m = s.savings.members.find((x) => x.id === id);
    if (m) m.passbookToken = randomBytes(18).toString("base64url");
  });
  refresh();
}

/* ── Payments ───────────────────────────────────────────── */

export async function addPayment(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const memberId = str(fd, "memberId");
  const date = str(fd, "date");
  const amount = num(fd, "amount");
  const method = str(fd, "method") as PaymentMethod;
  const reference = str(fd, "reference").slice(0, 60);
  const rateInput = num(fd, "rate");

  if (!isDate(date)) errors.date = "Choose the payment date.";
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) errors.amount = "Enter the amount paid.";
  if (!["cash", "upi", "card", "bank"].includes(method)) errors.method = "Choose how it was paid.";

  const ok = await updateStore((s) => {
    const m = s.savings.members.find((x) => x.id === memberId);
    if (!m) {
      errors.memberId = "Member not found.";
      return false;
    }
    const plan = s.savings.plans.find((p) => p.id === m.planId);
    let rate: number | undefined;
    let grams: number | undefined;
    if (plan?.type === "weight") {
      if (!Number.isFinite(rateInput) || rateInput <= 0) errors.rate = "Enter the gold rate used (₹ per gram).";
      else {
        rate = rateInput;
        grams = roundGrams(amount / rateInput);
      }
    }
    if (method === "cash") {
      const cashToday = m.payments.filter((p) => p.method === "cash" && p.date === date).reduce((a, p) => a + p.amount, 0);
      if (cashToday + amount >= CASH_LIMIT)
        errors.amount = `Cash from one person in a day must be below ₹${CASH_LIMIT.toLocaleString("en-IN")} (Income Tax Act). Take the rest by UPI, card or bank transfer.`;
    }
    if (Object.keys(errors).length) return false;
    m.payments.push({ id: randomUUID(), date, amount, method, reference, rate, grams });
    m.payments.sort((a, b) => a.date.localeCompare(b.date));
    return true;
  });

  if (!ok) return { errors, message: "Please fix the highlighted fields." };
  refresh();
  redirect(`/admin/savings/members/${memberId}?paid=1`);
}

export async function deletePayment(fd: FormData) {
  await requireAdmin();
  const memberId = str(fd, "memberId");
  const paymentId = str(fd, "paymentId");
  await updateStore((s) => {
    const m = s.savings.members.find((x) => x.id === memberId);
    if (m) m.payments = m.payments.filter((p) => p.id !== paymentId);
  });
  refresh();
}

/* ── Enrolment requests ─────────────────────────────────── */

export async function setEnrolmentStatus(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const status = str(fd, "status") as EnrolmentStatus;
  if (!["new", "contacted", "enrolled", "dismissed"].includes(status)) return;
  await updateStore((s) => {
    const e = s.savings.enrolments.find((x) => x.id === id);
    if (e) e.status = status;
  });
  refresh();
}

/* ── Scheme terms ───────────────────────────────────────── */

export async function saveTerms(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const text = String(fd.get("text") ?? "").replace(/\r\n/g, "\n").trim().slice(0, 20000);
  if (text.length < 50) return { errors: { text: "The terms look too short." }, message: "Please fix the highlighted field." };
  await updateStore((s) => {
    s.savings.terms = { text, updatedAt: new Date().toISOString() };
  });
  refresh();
  return { ok: true, message: "Scheme Terms saved and live on the website." };
}

/* ── Customer login PIN ─────────────────────────────────── */

export type PinState = { pin?: string; message?: string } | undefined;

/** Create (or reset) the 4-digit login PIN for a member's mobile number. Shown once. */
export async function setCustomerPin(_prev: PinState, fd: FormData): Promise<PinState> {
  await requireAdmin();
  const memberId = str(fd, "memberId");
  const pin = newPin();
  const ok = await updateStore((s) => {
    const m = s.savings.members.find((x) => x.id === memberId);
    if (!m) return false;
    s.savings.customers[m.phone] = {
      pinHash: hashPin(pin),
      pinSetAt: new Date().toISOString(),
      failedAttempts: 0,
    };
    return true;
  });
  if (!ok) return { message: "Member not found." };
  revalidatePath(`/admin/savings/members/${memberId}`);
  return { pin };
}

export async function removeCustomerLogin(fd: FormData) {
  await requireAdmin();
  const memberId = str(fd, "memberId");
  await updateStore((s) => {
    const m = s.savings.members.find((x) => x.id === memberId);
    if (m) delete s.savings.customers[m.phone];
  });
  revalidatePath(`/admin/savings/members/${memberId}`);
}

/* ── Demo customers ─────────────────────────────────────── */

export async function addDemoCustomersAction() {
  await requireAdmin();
  await updateStore((s) => {
    if (s.savings.members.some((m) => m.sample)) return; // already added
    addDemoCustomers(s);
  });
  refresh();
  redirect("/admin/savings?demo=added");
}

export async function removeDemoCustomersAction() {
  await requireAdmin();
  await updateStore((s) => removeDemoCustomers(s));
  refresh();
  redirect("/admin/savings?demo=removed");
}
