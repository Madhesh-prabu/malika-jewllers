/**
 * Gold savings scheme types and calculations (pure — safe on server and client).
 *
 * Two kinds of plan:
 *  - "amount": fixed monthly instalment; the shop adds bonus instalment(s) at maturity.
 *  - "weight": every payment is converted to gold grams at that day's rate.
 * In both, the savings are redeemed only as jewellery at the shop.
 */

export type PlanType = "amount" | "weight";

export type SchemePlan = {
  id: string;
  name: string;
  type: PlanType;
  /** Number of monthly instalments. */
  months: number;
  /** Lowest monthly instalment accepted, ₹. */
  minMonthly: number;
  /** Amount plans: instalments the shop adds at maturity (e.g. 1 = "11 + 1"). */
  bonusInstalments: number;
  /** Weight plans: purity used to convert payments to grams. */
  rateKarat: "22K" | "24K";
  /** Weight plans: discount on making charges at redemption, %. */
  makingDiscountPercent: number;
  description: string;
  active: boolean;
};

export type PaymentMethod = "cash" | "upi" | "card" | "bank";

export type SchemePayment = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  /** Weight plans: ₹ per gram used for this payment, and the grams credited. */
  rate?: number;
  grams?: number;
};

export type MemberStatus = "active" | "completed" | "redeemed" | "closed";

export type SchemeMember = {
  id: string;
  /** Secret used in the customer's passbook link. */
  passbookToken: string;
  name: string;
  phone: string;
  planId: string;
  monthlyAmount: number;
  /** YYYY-MM-DD — the first instalment's due date. */
  startDate: string;
  status: MemberStatus;
  /** PAN, where required by law (large or cash payments). Never shown on the passbook. */
  pan?: string;
  notes: string;
  payments: SchemePayment[];
  createdAt: string;
  /** Demo data (fake phone number): WhatsApp buttons are switched off. */
  sample?: boolean;
};

export type EnrolmentStatus = "new" | "contacted" | "enrolled" | "dismissed";

export type Enrolment = {
  id: string;
  name: string;
  phone: string;
  planId: string;
  monthlyAmount: number;
  message: string;
  status: EnrolmentStatus;
  memberId?: string;
  /** The customer ticked "I agree to the Scheme Terms". */
  termsAccepted?: boolean;
  createdAt: string;
  /** Demo data. */
  sample?: boolean;
};

/** Longest plan allowed, so jewellery is bought within 12 months of the first payment. */
export const MAX_PLAN_MONTHS = 11;

/** Cash from one person in one day must stay below this (Income Tax Act, s. 269ST). */
export const CASH_LIMIT = 200000;

export const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const methodLabel: Record<PaymentMethod, string> = {
  cash: "Cash",
  upi: "UPI",
  card: "Card",
  bank: "Bank transfer",
};

export const statusLabel: Record<MemberStatus, string> = {
  active: "Active",
  completed: "Completed — ready to redeem",
  redeemed: "Redeemed",
  closed: "Closed",
};

/** Today in India as YYYY-MM-DD. */
export function todayKey(d = new Date()) {
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/** Add calendar months to a YYYY-MM-DD date (clamped to month end). */
export function addMonths(date: string, n: number) {
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, last));
  return target.toISOString().slice(0, 10);
}

export function formatDay(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export const grams = (g: number) => `${g.toFixed(3)} g`;

/** Round grams to milligram precision. */
export const roundGrams = (g: number) => Math.floor(g * 1000) / 1000;

export type MemberSummary = {
  instalmentsPaid: number;
  totalPaid: number;
  totalGrams: number;
  /** Instalments that should have been paid by today. */
  instalmentsDue: number;
  overdue: number;
  nextDueDate: string | null;
  maturityDate: string;
  /** Last day to buy the jewellery: 12 months after the first payment (or start date). */
  redeemBy: string;
  complete: boolean;
  /** Amount plans: the shop's bonus (earned once all instalments are paid). */
  bonus: number;
  /** Value available for jewellery: amount plans = paid + bonus. */
  redeemableValue: number;
};

/**
 * Instalments are counted as total paid ÷ monthly amount (so a double payment
 * covers two months).
 */
export function summarise(member: SchemeMember, plan: SchemePlan | undefined, today = todayKey()): MemberSummary {
  const months = plan?.months ?? 11;
  const totalPaid = member.payments.reduce((a, p) => a + p.amount, 0);
  const totalGrams = roundGrams(member.payments.reduce((a, p) => a + (p.grams ?? 0), 0));
  const instalmentsPaid = Math.min(months, Math.floor((totalPaid + 0.5) / member.monthlyAmount));

  let instalmentsDue = 0;
  for (let i = 0; i < months; i++) if (addMonths(member.startDate, i) <= today) instalmentsDue = i + 1;

  const complete = instalmentsPaid >= months;
  const bonus = plan?.type === "amount" && complete ? member.monthlyAmount * plan.bonusInstalments : 0;

  return {
    instalmentsPaid,
    totalPaid,
    totalGrams,
    instalmentsDue,
    overdue: Math.max(0, instalmentsDue - instalmentsPaid),
    nextDueDate: complete ? null : addMonths(member.startDate, instalmentsPaid),
    maturityDate: addMonths(member.startDate, months),
    redeemBy: addDays(addMonths(member.payments[0]?.date ?? member.startDate, 12), -1),
    complete,
    bonus,
    redeemableValue: totalPaid + bonus,
  };
}

/** What a plan gives for a monthly amount, at today's rate (for the calculators). */
export function projectPlan(plan: SchemePlan, monthly: number, ratePerGram: number | null) {
  const paid = monthly * plan.months;
  if (plan.type === "amount") {
    const bonus = monthly * plan.bonusInstalments;
    return { paid, bonus, total: paid + bonus, grams: ratePerGram ? roundGrams((paid + bonus) / ratePerGram) : null };
  }
  return { paid, bonus: 0, total: paid, grams: ratePerGram ? roundGrams(paid / ratePerGram) : null };
}

/** Indian mobile number → "91XXXXXXXXXX", or null if invalid. */
export function normalisePhone(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (d.length === 10) return `91${d}`;
  if (d.length === 12 && d.startsWith("91")) return d;
  return null;
}

/** Admin-only cookie that shows the welcome message (and new PIN) once after adding a member. */
export const WELCOME_COOKIE = "bm_welcome";

/** The WhatsApp welcome message for a member: passbook link (no PIN needed) + login details. */
export function welcomeMessage(o: {
  name: string;
  shopName: string;
  planName: string;
  passbookUrl: string;
  loginUrl: string;
  phone: string;
  pin?: string;
}) {
  const first = o.name.split(" ")[0];
  return (
    `Vanakkam ${first}! Welcome to the ${o.planName} at ${o.shopName}.\n\n` +
    `See your savings any time — just tap:\n${o.passbookUrl}\n` +
    (o.pin
      ? `\nOr sign in at ${o.loginUrl}\nMobile: ${o.phone.slice(2)}\nPIN: ${o.pin}\n`
      : `\nYou can also sign in at ${o.loginUrl} with your mobile number and PIN.\n`) +
    `\nPlease keep this message private.`
  );
}
