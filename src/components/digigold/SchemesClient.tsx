"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { enrol, type EnrolState } from "@/app/(site)/gold-savings/actions";
import { WhatsAppIcon } from "@/components/icons";
import { formatPrice, whatsappHref } from "@/config/site";
import { safeAction } from "@/lib/safe-action";
import { projectPlan, type SchemePlan } from "@/lib/savings-calc";

type Props = {
  plans: SchemePlan[];
  rates: Partial<Record<"22K" | "24K", number>>;
  whatsappNumber: string;
};

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/15";

export default function SchemesClient({ plans, rates, whatsappNumber }: Props) {
  const [amounts, setAmounts] = useState<Record<string, string>>(
    Object.fromEntries(plans.map((p) => [p.id, String(p.type === "amount" ? Math.max(p.minMonthly, 2000) : Math.max(p.minMonthly, 1000))])),
  );
  const [selected, setSelected] = useState(plans[0]?.id ?? "");
  const [state, action, pending] = useActionState<EnrolState, FormData>(
    safeAction(enrol, { ok: false as const, message: "Sorry, we could not send your request. Please message us on WhatsApp instead." }),
    undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.ok) {
      doneRef.current?.focus();
      // Count the enrolment in the site analytics.
      navigator.sendBeacon?.("/api/track", new Blob([JSON.stringify({ t: "ev", e: "scheme_enrol" })], { type: "text/plain" }));
    }
  }, [state]);

  const errors = state && !state.ok ? state.errors ?? {} : {};
  const amountOf = (id: string) => amounts[id] ?? "";

  function join(planId: string) {
    setSelected(planId);
    document.getElementById("join")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => (document.getElementById("enrol-name") as HTMLInputElement | null)?.focus({ preventScroll: true }), 400);
  }

  return (
    <>
      {/* Plans */}
      <section id="plans" aria-labelledby="plans-h" className="scroll-mt-6">
        <h2 id="plans-h" className="text-center font-serif text-[28px] text-maroon sm:text-[36px]">
          Choose your savings plan
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-[14.5px] text-ink/65">
          Change the monthly amount to see what you will have at the end.
        </p>

        <div className={`mt-8 grid gap-6 ${plans.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-xl"}`}>
          {plans.map((plan) => {
            const monthly = Number(amountOf(plan.id).replace(/[₹,\s]/g, ""));
            const valid = Number.isFinite(monthly) && monthly >= plan.minMonthly;
            const rate = rates[plan.rateKarat] ?? null;
            const proj = valid ? projectPlan(plan, monthly, rate) : null;
            return (
              <article key={plan.id} className="flex flex-col overflow-hidden rounded-3xl border border-gold/60 bg-white shadow-[0_18px_40px_-28px_rgba(61,13,25,0.6)]">
                <div className="foil-band px-6 py-3 text-center text-[11px] font-bold tracking-[0.3em] text-maroon uppercase">
                  {plan.type === "amount" ? `${plan.months} + ${plan.bonusInstalments} months` : "Saved as gold weight"}
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-serif text-[26px] leading-tight text-maroon">{plan.name}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink/70">{plan.description}</p>

                  <ul className="mt-4 space-y-1.5 text-[13.5px] text-ink">
                    <li>• {plan.months} monthly instalments</li>
                    <li>• From {formatPrice(plan.minMonthly)} a month</li>
                    {plan.type === "amount" && plan.bonusInstalments > 0 && (
                      <li>
                        • Bonus of {plan.bonusInstalments} instalment{plan.bonusInstalments > 1 ? "s" : ""} as a discount on your jewellery, when all are paid
                      </li>
                    )}
                    {plan.type === "weight" && <li>• Each payment converted to {plan.rateKarat} gold at that day&apos;s rate</li>}
                    {plan.type === "weight" && plan.makingDiscountPercent > 0 && (
                      <li>• {plan.makingDiscountPercent}% off making charges at redemption</li>
                    )}
                  </ul>

                  <label className="mt-5 block">
                    <span className="text-[12.5px] font-medium text-ink">Monthly amount (₹)</span>
                    <input
                      inputMode="numeric"
                      value={amountOf(plan.id)}
                      onChange={(e) => setAmounts((a) => ({ ...a, [plan.id]: e.target.value }))}
                      aria-describedby={`proj-${plan.id}`}
                      className={`${inputCls} mt-1.5 font-serif text-[20px] text-maroon`}
                    />
                  </label>

                  <div id={`proj-${plan.id}`} aria-live="polite" className="mt-4 rounded-2xl bg-ivory p-4 text-[14px]">
                    {!proj ? (
                      <p className="text-amber-800">Minimum {formatPrice(plan.minMonthly)} a month.</p>
                    ) : plan.type === "amount" ? (
                      <dl className="space-y-1.5 tabular-nums">
                        <div className="flex justify-between">
                          <dt className="text-ink/65">You pay ({plan.months} × {formatPrice(monthly)})</dt>
                          <dd>{formatPrice(proj.paid)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-ink/65">Bonus (jewellery discount)</dt>
                          <dd className="font-semibold text-green-700">+ {formatPrice(proj.bonus)}</dd>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-line pt-2">
                          <dt className="font-semibold text-ink">Jewellery worth</dt>
                          <dd className="font-serif text-[24px] text-maroon">{formatPrice(proj.total)}</dd>
                        </div>
                        {proj.grams !== null && (
                          <p className="text-[12px] text-ink/55">
                            ≈ {proj.grams.toFixed(3)} g of {plan.rateKarat} gold at today&apos;s rate
                          </p>
                        )}
                      </dl>
                    ) : (
                      <dl className="space-y-1.5 tabular-nums">
                        <div className="flex justify-between">
                          <dt className="text-ink/65">You pay ({plan.months} × {formatPrice(monthly)})</dt>
                          <dd>{formatPrice(proj.paid)}</dd>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-line pt-2">
                          <dt className="font-semibold text-ink">Gold saved (approx.)</dt>
                          <dd className="font-serif text-[24px] text-maroon">
                            {proj.grams !== null ? `${proj.grams.toFixed(3)} g` : "—"}
                          </dd>
                        </div>
                        <p className="text-[12px] text-ink/55">
                          At today&apos;s {plan.rateKarat} rate. The actual grams depend on the rate on each payment day.
                        </p>
                      </dl>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => join(plan.id)}
                    className="mt-5 inline-flex items-center justify-center rounded-full border border-gold bg-maroon px-6 py-3 text-[12px] font-semibold tracking-[0.18em] text-gold-bright uppercase transition-transform hover:-translate-y-0.5"
                  >
                    Join this plan
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Enrol */}
      <section id="join" aria-labelledby="join-h" className="mt-20 scroll-mt-6">
        <div className="mx-auto max-w-2xl rounded-3xl border border-line bg-white p-6 shadow-[0_18px_40px_-30px_rgba(61,13,25,0.6)] sm:p-9">
          <h2 id="join-h" className="font-serif text-[28px] text-maroon sm:text-[32px]">
            Join a plan
          </h2>
          <p className="mt-1.5 text-[14px] text-ink/65">
            Send your details and our team will call you to complete enrolment at the showroom. No payment is taken online.
          </p>

          {state?.ok ? (
            <div ref={doneRef} tabIndex={-1} className="mt-6 rounded-2xl bg-green-50 p-5 outline-none">
              <p className="flex items-center gap-2 font-semibold text-green-800">
                <CheckCircle2 aria-hidden className="h-5 w-5" /> Thank you — we have your request.
              </p>
              <p className="mt-1.5 text-[14px] text-green-900/80">
                For a faster reply, send the same details to us on WhatsApp.
              </p>
              <a
                href={whatsappHref(state.whatsappText, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-[13px] font-semibold text-gold-bright"
              >
                <WhatsAppIcon aria-hidden className="h-4 w-4" /> Send on WhatsApp
              </a>
            </div>
          ) : (
            <form
              ref={formRef}
              noValidate
              className="mt-6 grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                startTransition(() => action(fd));
              }}
            >
              {/* Honeypot (hidden from people) */}
              <div aria-hidden className="absolute -left-[9999px]">
                <label>
                  Company <input name="company" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <Field label="Your name" error={errors.name} id="enrol-name">
                <input id="enrol-name" name="name" autoComplete="name" required className={inputCls} />
              </Field>
              <Field label="Mobile number" error={errors.phone} id="enrol-phone">
                <input id="enrol-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required className={inputCls} />
              </Field>
              <Field label="Plan" error={errors.planId} id="enrol-plan">
                <select
                  id="enrol-plan"
                  name="planId"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                  className={inputCls}
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Monthly amount (₹)" error={errors.monthlyAmount} id="enrol-amount">
                <input
                  id="enrol-amount"
                  name="monthlyAmount"
                  inputMode="numeric"
                  value={amountOf(selected)}
                  onChange={(e) => setAmounts((a) => ({ ...a, [selected]: e.target.value }))}
                  className={inputCls}
                />
              </Field>
              <Field label="Message (optional)" id="enrol-msg" className="sm:col-span-2">
                <textarea id="enrol-msg" name="message" rows={2} maxLength={300} className={inputCls} />
              </Field>

              <div className="sm:col-span-2">
                <label className="flex items-start gap-2.5 text-[14px] text-ink">
                  <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#3d0d19]" />
                  <span>
                    I have read and agree to the{" "}
                    <a href="/gold-savings/terms" target="_blank" className="font-medium text-maroon underline underline-offset-2">
                      Scheme Terms
                    </a>
                    .
                  </span>
                </label>
                {errors.terms && <p className="mt-1 text-[12.5px] text-red-700">{errors.terms}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex items-center gap-2 rounded-full border border-gold bg-maroon px-7 py-3.5 text-[12px] font-semibold tracking-[0.18em] text-gold-bright uppercase disabled:opacity-60"
                >
                  {pending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
                  Send my request
                </button>
                {state && !state.ok && (
                  <p role="alert" className="text-[14px] text-red-700">
                    {state.message}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

function Field({
  label,
  error,
  id,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-[12.5px] text-red-700">{error}</p>}
    </div>
  );
}
