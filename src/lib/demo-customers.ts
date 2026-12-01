import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { hashPin } from "@/lib/customer-auth";
import {
  addMonths,
  roundGrams,
  todayKey,
  type Enrolment,
  type MemberStatus,
  type PaymentMethod,
  type SchemeMember,
  type SchemePayment,
  type SchemePlan,
} from "@/lib/savings-calc";
import type { Store } from "@/lib/store";

/**
 * Demo savings-scheme customers for trying out the admin panel and customer login.
 * All marked `sample: true`; phone numbers are made up, so WhatsApp buttons are
 * switched off for them. Remove them all from Admin → Savings scheme.
 */

export const DEMO_LOGIN = { phone: "9000011111", pin: "2580" } as const;

type Spec = {
  name: string;
  phone: string;
  plan: "amount" | "weight";
  monthly: number;
  /** First instalment, in months before today (0 = this month). */
  startedMonthsAgo: number;
  /** Instalments paid. */
  paid: number;
  status: MemberStatus;
  pan?: string;
  notes?: string;
};

const SPECS: Spec[] = [
  { name: "Lakshmi Narayanan", phone: DEMO_LOGIN.phone, plan: "weight", monthly: 2000, startedMonthsAgo: 6, paid: 7, status: "active", notes: "Saving for daughter's wedding necklace." },
  { name: "Priya Raman", phone: "9000011112", plan: "amount", monthly: 3000, startedMonthsAgo: 8, paid: 9, status: "active" },
  { name: "Meenakshi Sundaram", phone: "9000011113", plan: "amount", monthly: 5000, startedMonthsAgo: 11, paid: 11, status: "completed", pan: "ABCPM1234K", notes: "Wants to see bangles when she comes in." },
  { name: "Karthik Murugan", phone: "9000011114", plan: "weight", monthly: 1500, startedMonthsAgo: 5, paid: 3, status: "active", notes: "Missed two months — call before the 10th." },
  { name: "Anitha Selvam", phone: "9000011115", plan: "amount", monthly: 1000, startedMonthsAgo: 2, paid: 3, status: "active" },
  { name: "Revathi Krishnan", phone: "9000011116", plan: "weight", monthly: 10000, startedMonthsAgo: 12, paid: 11, status: "redeemed", pan: "BKRPK5678L", notes: "Redeemed for a 22K haram." },
  { name: "Suresh Kumar", phone: "9000011117", plan: "amount", monthly: 2500, startedMonthsAgo: 4, paid: 5, status: "active" },
  { name: "Divya Ganesh", phone: "9000011118", plan: "weight", monthly: 500, startedMonthsAgo: 0, paid: 1, status: "active" },
];

const METHODS: PaymentMethod[] = ["cash", "upi", "upi", "card", "cash", "upi", "bank"];

export function addDemoCustomers(s: Store) {
  const plans = s.savings.plans;
  const amountPlan = plans.find((p) => p.type === "amount" && p.active) ?? plans.find((p) => p.type === "amount");
  const weightPlan = plans.find((p) => p.type === "weight" && p.active) ?? plans.find((p) => p.type === "weight");
  const planFor = (t: Spec["plan"]): SchemePlan | undefined => (t === "amount" ? amountPlan : weightPlan) ?? amountPlan ?? weightPlan;
  if (!planFor("amount")) return { added: 0 };

  const today = todayKey();
  const nowIso = new Date().toISOString();

  const members: SchemeMember[] = SPECS.map((spec, idx) => {
    const plan = planFor(spec.plan)!;
    const months = Math.min(spec.paid, plan.months);
    const startDate = addMonths(today.slice(0, 8) + "05", -spec.startedMonthsAgo);
    const rateNow = s.rates.gold.find((g) => g.karat === plan.rateKarat)?.price ?? 13000;

    const payments: SchemePayment[] = [];
    for (let i = 0; i < months; i++) {
      // Missed instalments are paid late for the "overdue" demo; others pay on time (a few days either way).
      const date = addMonths(startDate, i).slice(0, 8) + String(3 + ((idx + i) % 6)).padStart(2, "0");
      if (date > today) break;
      const amount = spec.monthly;
      const p: SchemePayment = {
        id: randomUUID(),
        date,
        amount,
        method: METHODS[(idx + i) % METHODS.length],
        reference: METHODS[(idx + i) % METHODS.length] === "upi" ? `UPI${(123456 + idx * 97 + i * 13) % 1000000}` : "",
      };
      if (plan.type === "weight") {
        // Older payments at slightly lower rates (gold has been rising).
        const monthsBack = Math.max(0, spec.startedMonthsAgo - i);
        const rate = Math.round(rateNow * (1 - 0.012 * monthsBack));
        p.rate = rate;
        p.grams = roundGrams(amount / rate);
      }
      payments.push(p);
    }

    return {
      id: randomUUID(),
      passbookToken: randomBytes(18).toString("base64url"),
      name: spec.name,
      phone: `91${spec.phone}`,
      planId: plan.id,
      monthlyAmount: spec.monthly,
      startDate,
      status: spec.status,
      pan: spec.pan,
      notes: spec.notes ?? "",
      payments,
      createdAt: nowIso,
      sample: true,
    };
  });

  const enrolments: Enrolment[] = [
    { name: "Gayathri Vel", phone: "919000011121", plan: "amount", monthly: 2000, status: "new", message: "Can I start from next month?", hoursAgo: 3 },
    { name: "Bala Subramani", phone: "919000011122", plan: "weight", monthly: 5000, status: "new", message: "", hoursAgo: 26 },
    { name: "Sangeetha Arun", phone: "919000011123", plan: "amount", monthly: 1000, status: "contacted", message: "Please call after 6 pm.", hoursAgo: 72 },
  ].map((e) => ({
    id: randomUUID(),
    name: e.name,
    phone: e.phone,
    planId: planFor(e.plan as Spec["plan"])!.id,
    monthlyAmount: e.monthly,
    message: e.message,
    status: e.status as Enrolment["status"],
    termsAccepted: true,
    createdAt: new Date(Date.now() - e.hoursAgo * 3_600_000).toISOString(),
    sample: true,
  }));

  s.savings.members.push(...members);
  s.savings.enrolments.unshift(...enrolments);
  // One demo customer can sign in, so the customer side can be tried.
  s.savings.customers[`91${DEMO_LOGIN.phone}`] = { pinHash: hashPin(DEMO_LOGIN.pin), pinSetAt: nowIso, failedAttempts: 0 };
  return { added: members.length };
}

export function removeDemoCustomers(s: Store) {
  const demoPhones = new Set(s.savings.members.filter((m) => m.sample).map((m) => m.phone));
  const before = s.savings.members.length;
  s.savings.members = s.savings.members.filter((m) => !m.sample);
  s.savings.enrolments = s.savings.enrolments.filter((e) => !e.sample);
  for (const phone of demoPhones) if (!s.savings.members.some((m) => m.phone === phone)) delete s.savings.customers[phone];
  return { removed: before - s.savings.members.length };
}
