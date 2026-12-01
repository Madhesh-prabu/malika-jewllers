import { CalendarClock, CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/config/site";
import { formatDay, methodLabel, statusLabel, summarise, type SchemeMember, type SchemePlan } from "@/lib/savings-calc";

/** One savings plan's summary card and payment list (used by the passbook link and the customer account). */
export default function PassbookView({
  member,
  plan,
  headingLevel = 2,
}: {
  member: SchemeMember;
  plan: SchemePlan | undefined;
  headingLevel?: 2 | 3;
}) {
  const s = summarise(member, plan);
  const months = plan?.months ?? 11;
  const isWeight = plan?.type === "weight";
  const H = headingLevel === 2 ? "h2" : "h3";

  const tiles = [
    { label: "Total paid", value: formatPrice(s.totalPaid) },
    { label: "Instalments", value: `${s.instalmentsPaid} of ${months}` },
    isWeight
      ? { label: `Gold saved (${plan?.rateKarat})`, value: `${s.totalGrams.toFixed(3)} g` }
      : {
          label: "Bonus (jewellery discount)",
          value: s.complete ? formatPrice(s.bonus) : `${formatPrice(member.monthlyAmount * (plan?.bonusInstalments ?? 0))} on completion`,
        },
    { label: "Maturity", value: formatDay(s.maturityDate) },
  ];

  return (
    <div>
      <p className="text-[15px] text-ink/70">
        <span className="font-semibold text-ink">{plan?.name ?? "Savings plan"}</span> · {formatPrice(member.monthlyAmount)} a month ·{" "}
        {statusLabel[member.status]}
      </p>

      <div className="mt-4 overflow-hidden rounded-3xl border border-gold bg-[radial-gradient(ellipse_at_30%_0%,#6e1729_0%,#3d0d19_75%)] p-6 text-ivory sm:p-8">
        <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label}>
              <dt className="text-[11.5px] tracking-[0.14em] text-ivory/60 uppercase">{t.label}</dt>
              <dd className="foil-gold mt-1 font-serif text-[22px] leading-tight tabular-nums sm:text-[26px]">{t.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6">
          <div
            role="progressbar"
            aria-label="Instalments paid"
            aria-valuemin={0}
            aria-valuemax={months}
            aria-valuenow={s.instalmentsPaid}
            className="h-2.5 overflow-hidden rounded-full bg-white/15"
          >
            <div className="h-full rounded-full bg-gold-bright" style={{ width: `${(s.instalmentsPaid / months) * 100}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-ivory/75">
            {s.complete ? (
              <span className="inline-flex items-center gap-1.5 text-gold-bright">
                <CheckCircle2 aria-hidden className="h-4 w-4" /> All instalments paid — visit us to choose your jewellery by{" "}
                {formatDay(s.redeemBy)}.
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock aria-hidden className="h-4 w-4" />
                Next instalment due {s.nextDueDate ? formatDay(s.nextDueDate) : "—"}
                {s.overdue > 0 && <span className="text-gold-bright"> · {s.overdue} pending</span>}
              </span>
            )}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <H className="font-serif text-[22px] text-maroon">Payments</H>
        {member.payments.length === 0 ? (
          <p className="mt-3 text-[14px] text-ink/60">No payments recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full text-left text-[13.5px] sm:text-[14px]">
              <thead className="bg-ivory text-[11.5px] tracking-wide text-ink/55 uppercase">
                <tr>
                  <th className="hidden px-3 py-2.5 font-medium sm:table-cell sm:px-4">#</th>
                  <th className="px-3 py-2.5 font-medium sm:px-4">Date</th>
                  <th className="px-3 py-2.5 text-right font-medium sm:px-4">Amount</th>
                  {isWeight && <th className="px-3 py-2.5 text-right font-medium sm:px-4">Rate /g</th>}
                  {isWeight && <th className="px-3 py-2.5 text-right font-medium sm:px-4">Gold</th>}
                  <th className="hidden px-3 py-2.5 font-medium sm:table-cell sm:px-4">Paid by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line tabular-nums">
                {member.payments.map((p, i) => (
                  <tr key={p.id}>
                    <td className="hidden px-3 py-2.5 text-ink/50 sm:table-cell sm:px-4">{i + 1}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap sm:px-4">{formatDay(p.date)}</td>
                    <td className="px-3 py-2.5 text-right sm:px-4">{formatPrice(p.amount)}</td>
                    {isWeight && <td className="px-3 py-2.5 text-right sm:px-4">{p.rate ? formatPrice(p.rate) : "—"}</td>}
                    {isWeight && (
                      <td className="px-3 py-2.5 text-right sm:px-4">{p.grams !== undefined ? `${p.grams.toFixed(3)} g` : "—"}</td>
                    )}
                    <td className="hidden px-3 py-2.5 text-ink/70 sm:table-cell sm:px-4">{methodLabel[p.method]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-6 text-[13px] leading-relaxed text-ink/70">
        Please buy your jewellery by <strong className="text-ink">{formatDay(s.redeemBy)}</strong> (12 months from your first
        payment). See the{" "}
        <a href="/gold-savings/terms" className="text-maroon underline underline-offset-2">
          Scheme Terms
        </a>
        .
      </p>
    </div>
  );
}
