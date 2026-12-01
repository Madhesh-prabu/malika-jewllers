import Link from "next/link";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { addPayment, deleteMember, deletePayment, newPassbookLink } from "@/app/admin/savings-actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import CopyButton from "@/components/admin/CopyButton";
import MemberForm from "@/components/admin/MemberForm";
import PageHeading from "@/components/admin/PageHeading";
import PinCard from "@/components/admin/PinCard";
import { WhatsAppIcon } from "@/components/icons";
import { formatPrice, siteConfig, whatsappHref } from "@/config/site";
import {
  WELCOME_COOKIE,
  formatDay,
  methodLabel,
  statusLabel,
  summarise,
  todayKey,
  welcomeMessage,
  type PaymentMethod,
} from "@/lib/savings-calc";
import { getStore } from "@/lib/store";

export const metadata = { title: "Member" };

const card = "rounded-2xl border border-line bg-white p-6";

export default async function MemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; paid?: string }>;
}) {
  const { id } = await params;
  const { saved, paid } = await searchParams;
  const { savings, rates } = await getStore();
  const member = savings.members.find((m) => m.id === id);
  if (!member) notFound();
  const plan = savings.plans.find((p) => p.id === member.planId);
  const s = summarise(member, plan);
  const isWeight = plan?.type === "weight";
  const todayRate = rates.gold.find((g) => g.karat === (plan?.rateKarat ?? "22K"))?.price;
  const login = savings.customers[member.phone];

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const passbookUrl = `${proto}://${host}/passbook/${member.passbookToken}`;
  const loginUrl = `${proto}://${host}/account/login`;
  // Shown for 10 minutes after adding the member (set by saveMember).
  const [welcomeId, welcomePin] = ((await cookies()).get(WELCOME_COOKIE)?.value ?? "").split(".");
  const welcome = welcomeId === member.id && saved ? { pin: welcomePin || undefined } : null;
  const shareText =
    `Vanakkam ${member.name.split(" ")[0]}, here is your ${plan?.name ?? "savings"} passbook from ${siteConfig.name}. ` +
    `It shows every payment${isWeight ? " and the gold saved" : ""}:\n${passbookUrl}\nPlease keep this link private.`;
  const reminderText =
    `Vanakkam ${member.name.split(" ")[0]}, a gentle reminder from ${siteConfig.name}: your ${plan?.name ?? "savings"} instalment of ` +
    `${formatPrice(member.monthlyAmount)} is due${s.nextDueDate ? ` on ${formatDay(s.nextDueDate)}` : ""}. Thank you!`;

  return (
    <>
      <Link href="/admin/savings" className="text-[13px] text-ink/60 hover:text-maroon">
        ← Savings scheme
      </Link>
      <div className="mt-3">
        <PageHeading
          title={member.name}
          description={`+${member.phone}${member.pan ? ` · PAN ${member.pan}` : ""} · ${plan?.name ?? "Plan removed"} · ${formatPrice(member.monthlyAmount)}/month · ${statusLabel[member.status]} · redeem by ${formatDay(s.redeemBy)}`}
        />
      </div>

      {member.sample && (
        <p className="mb-5 rounded-xl border border-violet-300 bg-violet-50 px-4 py-3 text-[14px] text-violet-900">
          <strong>Demo member.</strong> The phone number is made up, so WhatsApp buttons are switched off. Remove all demo
          customers from the Savings scheme page.
        </p>
      )}
      {welcome && !member.sample ? (
        <div role="status" className="mb-6 rounded-2xl border border-green-300 bg-green-50 p-5 sm:p-6">
          <p className="flex items-center gap-2 text-[16px] font-semibold text-green-900">
            <CheckCircle2 aria-hidden className="h-5 w-5" /> {member.name} has been added.
          </p>
          <p className="mt-1 text-[14px] text-green-900/80">
            Last step: send the welcome message. It has a link that opens their savings directly
            {welcome.pin ? " and their login PIN" : ""}.
          </p>
          {welcome.pin && (
            <p className="mt-3 text-[14px] text-green-900">
              Login PIN: <span className="font-mono text-[24px] font-semibold tracking-[0.3em] text-maroon">{welcome.pin}</span>
            </p>
          )}
          <a
            href={whatsappHref(
              welcomeMessage({
                name: member.name,
                shopName: siteConfig.name,
                planName: plan?.name ?? "savings plan",
                passbookUrl,
                loginUrl,
                phone: member.phone,
                pin: welcome.pin,
              }),
              member.phone,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-3 text-[14px] font-semibold text-gold-bright"
          >
            <WhatsAppIcon aria-hidden className="h-5 w-5" /> Send welcome message on WhatsApp
          </a>
        </div>
      ) : (
        (saved || paid) && (
          <p role="status" className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
            <CheckCircle2 aria-hidden className="h-4 w-4" /> {paid ? "Payment recorded." : "Member saved."}
          </p>
        )
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total paid", value: formatPrice(s.totalPaid) },
          { label: "Instalments", value: `${s.instalmentsPaid} / ${plan?.months ?? "?"}` },
          isWeight
            ? { label: `Gold saved (${plan?.rateKarat})`, value: `${s.totalGrams.toFixed(3)} g` }
            : { label: "Redeemable value", value: formatPrice(s.redeemableValue), hint: s.complete ? `incl. bonus ${formatPrice(s.bonus)}` : "bonus added on completion" },
          { label: s.complete ? "Matured" : "Next due", value: s.complete ? formatDay(s.maturityDate) : s.nextDueDate ? formatDay(s.nextDueDate) : "—" },
        ].map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-white p-5">
            <p className="text-[13px] text-ink/60">{t.label}</p>
            <p className="mt-1 font-serif text-[26px] leading-none text-maroon tabular-nums">{t.value}</p>
            {"hint" in t && t.hint && <p className="mt-1.5 text-[11.5px] text-ink/50">{t.hint}</p>}
          </div>
        ))}
      </div>
      {member.status === "active" && s.overdue > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-800">
          <AlertTriangle aria-hidden className="h-4 w-4" /> {s.overdue} instalment{s.overdue > 1 ? "s" : ""} overdue.
          {!member.sample && (
            <a href={whatsappHref(reminderText, member.phone)} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              Send a WhatsApp reminder
            </a>
          )}
        </p>
      )}
      {(member.status === "active" || member.status === "completed") && todayKey() > s.redeemBy && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-800">
          <AlertTriangle aria-hidden className="h-4 w-4" /> The 12-month redemption date ({formatDay(s.redeemBy)}) has passed.
          Ask the customer to choose their jewellery.
        </p>
      )}
      {s.complete && member.status === "active" && (
        <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
          All instalments paid. Change the status to “Completed” (or “Redeemed” once the jewellery is bought) below.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Payments */}
        <section className={card} aria-labelledby="p-h">
          <h2 id="p-h" className="text-[16px] font-semibold text-ink">Payments</h2>
          {member.payments.length === 0 ? (
            <p className="mt-3 text-[14px] text-ink/55">No payments yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-[13.5px]">
                <thead className="text-[11.5px] text-ink/55 uppercase">
                  <tr className="border-b border-line">
                    <th className="py-2 font-medium">Date</th>
                    <th className="py-2 text-right font-medium">Amount</th>
                    {isWeight && <th className="py-2 text-right font-medium">Gold</th>}
                    <th className="py-2 pl-4 font-medium">Method</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {member.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5">{formatDay(p.date)}</td>
                      <td className="py-2.5 text-right">{formatPrice(p.amount)}</td>
                      {isWeight && (
                        <td className="py-2.5 text-right">
                          {p.grams?.toFixed(3)} g<span className="block text-[11.5px] text-ink/50">@ {p.rate ? formatPrice(p.rate) : "—"}</span>
                        </td>
                      )}
                      <td className="py-2.5 pl-4 text-ink/70">
                        {methodLabel[p.method]}
                        {p.reference && <span className="block text-[11.5px] text-ink/50">{p.reference}</span>}
                      </td>
                      <td className="py-2.5 text-right">
                        <form action={deletePayment}>
                          <input type="hidden" name="memberId" value={member.id} />
                          <input type="hidden" name="paymentId" value={p.id} />
                          <ConfirmSubmit
                            message={`Delete the payment of ${formatPrice(p.amount)} on ${formatDay(p.date)}?`}
                            ariaLabel="Delete payment"
                            className="rounded p-1.5 text-ink/40 hover:text-red-700"
                          >
                            <Trash2 aria-hidden className="h-4 w-4" />
                          </ConfirmSubmit>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3 className="mt-6 border-t border-line pt-5 text-[15px] font-semibold text-ink">Record a payment</h3>
          <AdminForm key={member.payments.length} action={addPayment} submitLabel="Record payment" className="mt-3">
            <input type="hidden" name="memberId" value={member.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="date" label="Date">
                <input id="date" name="date" type="date" defaultValue={todayKey()} className={inputCls} />
              </Field>
              <Field name="amount" label="Amount (₹)">
                <input id="amount" name="amount" inputMode="decimal" defaultValue={member.monthlyAmount} className={inputCls} />
              </Field>
              <Field name="method" label="Paid by">
                <select id="method" name="method" defaultValue="cash" className={inputCls}>
                  {(Object.keys(methodLabel) as PaymentMethod[]).map((m) => (
                    <option key={m} value={m}>
                      {methodLabel[m]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field name="reference" label="Receipt / UPI ref (optional)">
                <input id="reference" name="reference" maxLength={60} className={inputCls} />
              </Field>
              {isWeight && (
                <Field
                  name="rate"
                  label={`${plan?.rateKarat} rate used (₹/g)`}
                  hint="Today's website rate is filled in. Change it for a past date."
                  className="sm:col-span-2"
                >
                  <input id="rate" name="rate" inputMode="decimal" defaultValue={todayRate ?? ""} className={inputCls} />
                </Field>
              )}
            </div>
          </AdminForm>
        </section>

        {/* Passbook */}
        <div className="space-y-6">
          <PinCard
            memberId={member.id}
            name={member.name}
            phone={member.phone}
            loginUrl={loginUrl}
            passbookUrl={passbookUrl}
            planName={plan?.name ?? "savings plan"}
            demo={member.sample}
            hasLogin={Boolean(login)}
            lastLoginAt={login?.lastLoginAt}
            lockedUntil={login?.lockedUntil}
          />
          <section className={card} aria-labelledby="pb-h">
            <h2 id="pb-h" className="text-[16px] font-semibold text-ink">Customer passbook</h2>
            <p className="mt-1 text-[13px] text-ink/60">A private link the customer can open to see their payments{isWeight ? " and gold saved" : ""}.</p>
            <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-[12.5px] break-all text-ink/75">{passbookUrl}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {!member.sample && (
              <a
                href={whatsappHref(shareText, member.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-maroon px-3 py-2 text-[13px] font-medium text-gold-bright"
              >
                <WhatsAppIcon aria-hidden className="h-4 w-4" /> Send on WhatsApp
              </a>
              )}
              <CopyButton text={passbookUrl} />
              <a
                href={`/passbook/${member.passbookToken}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] hover:border-maroon"
              >
                <ExternalLink aria-hidden className="h-4 w-4" /> Open
              </a>
            </div>
            <form action={newPassbookLink} className="mt-3">
              <input type="hidden" name="id" value={member.id} />
              <ConfirmSubmit
                message="Create a new passbook link? The old link will stop working."
                className="inline-flex items-center gap-1.5 text-[12.5px] text-ink/55 hover:text-maroon"
              >
                <RefreshCw aria-hidden className="h-3.5 w-3.5" /> Replace link (if it was shared by mistake)
              </ConfirmSubmit>
            </form>
          </section>

          <section className="rounded-2xl border border-red-200 bg-white p-6">
            <h2 className="text-[15px] font-semibold text-ink">Delete member</h2>
            <p className="mt-1 text-[13px] text-ink/60">Removes the member, their payments and passbook. Usually set the status to Closed instead.</p>
            <form action={deleteMember} className="mt-3">
              <input type="hidden" name="id" value={member.id} />
              <ConfirmSubmit
                message={`Delete ${member.name} and all ${member.payments.length} payment records? This cannot be undone.`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-600 px-3 py-2 text-[13px] font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 aria-hidden className="h-4 w-4" /> Delete member
              </ConfirmSubmit>
            </form>
          </section>
        </div>
      </div>

      <section className="mt-8" aria-labelledby="d-h">
        <h2 id="d-h" className="mb-3 text-[16px] font-semibold text-ink">Member details</h2>
        <MemberForm plans={savings.plans} member={member} />
      </section>
    </>
  );
}
