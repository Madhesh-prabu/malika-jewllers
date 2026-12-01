import Link from "next/link";
import { AlertTriangle, CheckCircle2, Plus, Search, UserPlus } from "lucide-react";
import { setEnrolmentStatus } from "@/app/admin/savings-actions";
import PageHeading from "@/components/admin/PageHeading";
import SavingsTabs from "@/components/admin/SavingsTabs";
import { WhatsAppIcon } from "@/components/icons";
import { formatPrice, whatsappHref } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import { statusLabel, summarise, todayKey, type MemberStatus } from "@/lib/savings-calc";
import { getStore } from "@/lib/store";
import { DEMO_LOGIN } from "@/lib/demo-customers";
import { addDemoCustomersAction, removeDemoCustomersAction } from "@/app/admin/savings-actions";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

function DemoBadge() {
  return <span className="ml-1.5 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-800">Demo</span>;
}

export const metadata = { title: "Savings scheme" };

type SP = Promise<{ q?: string; plan?: string; status?: string; due?: string; deleted?: string; demo?: string }>;

const card = "rounded-2xl border border-line bg-white p-5";

export default async function SavingsPage({ searchParams }: { searchParams: SP }) {
  const { q = "", plan = "", status = "", due = "", deleted, demo } = await searchParams;
  const { savings } = await getStore();
  const { plans, members, enrolments } = savings;
  const today = todayKey();
  const month = today.slice(0, 7);

  const rows = members.map((m) => ({ m, plan: plans.find((p) => p.id === m.planId), s: summarise(m, plans.find((p) => p.id === m.planId), today) }));
  const active = rows.filter((r) => r.m.status === "active");
  const collectedThisMonth = members.reduce(
    (a, m) => a + m.payments.filter((p) => p.date.startsWith(month)).reduce((x, p) => x + p.amount, 0),
    0,
  );
  const totalHeld = rows.filter((r) => r.m.status === "active" || r.m.status === "completed").reduce((a, r) => a + r.s.totalPaid, 0);
  const gramsHeld = rows
    .filter((r) => r.m.status === "active" || r.m.status === "completed")
    .reduce((a, r) => a + r.s.totalGrams, 0);
  const overdueCount = active.filter((r) => r.s.overdue > 0).length;
  const openRequests = enrolments.filter((e) => e.status === "new" || e.status === "contacted");

  const query = q.trim().toLowerCase();
  const list = rows.filter(
    (r) =>
      (!plan || r.m.planId === plan) &&
      (!status || r.m.status === status) &&
      (!due || (r.m.status === "active" && r.s.overdue > 0)) &&
      (!query || r.m.name.toLowerCase().includes(query) || r.m.phone.includes(query.replace(/\D/g, "") || "~")),
  );

  return (
    <>
      <PageHeading
        title="Savings scheme"
        description="Gold Savings Scheme: enrolment requests, members and monthly payments."
        action={
          <Link
            href="/admin/savings/members/new"
            className="inline-flex items-center gap-2 rounded-lg bg-maroon px-5 py-3 text-[14px] font-semibold text-gold-bright hover:bg-wine-soft"
          >
            <UserPlus aria-hidden className="h-4 w-4" /> Add member
          </Link>
        }
      />
      <SavingsTabs active="overview" />

      {demo === "added" && (
        <div role="status" className="mb-5 rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-[14px] text-green-900">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 aria-hidden className="h-4 w-4" /> Demo customers added.
          </p>
          <p className="mt-1">
            Try the customer side: open{" "}
            <a href="/account/login" target="_blank" className="font-semibold underline">
              Customer login
            </a>{" "}
            and sign in with mobile <strong>{DEMO_LOGIN.phone}</strong> and PIN <strong>{DEMO_LOGIN.pin}</strong>.
          </p>
        </div>
      )}
      {demo === "removed" && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
          <CheckCircle2 aria-hidden className="h-4 w-4" /> Demo customers removed.
        </p>
      )}
      {deleted && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
          <CheckCircle2 aria-hidden className="h-4 w-4" /> Member deleted.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Active members", value: active.length.toLocaleString("en-IN") },
          { label: "Collected this month", value: formatPrice(collectedThisMonth) },
          { label: "Savings held", value: formatPrice(totalHeld), hint: gramsHeld > 0 ? `incl. ${gramsHeld.toFixed(3)} g on weight plans` : undefined },
          { label: "Overdue members", value: overdueCount.toLocaleString("en-IN"), warn: overdueCount > 0 },
        ].map((t) => (
          <div key={t.label} className={card}>
            <p className="text-[13px] text-ink/60">{t.label}</p>
            <p className={`mt-1 font-serif text-[28px] leading-none tabular-nums ${t.warn ? "text-red-700" : "text-maroon"}`}>{t.value}</p>
            {t.hint && <p className="mt-1.5 text-[11.5px] text-ink/50">{t.hint}</p>}
          </div>
        ))}
      </div>

      {/* Enrolment requests */}
      <section aria-labelledby="req-h" className="mt-8">
        <h2 id="req-h" className="text-[16px] font-semibold text-ink">
          Enrolment requests {openRequests.length > 0 && <span className="ml-1 rounded-full bg-maroon px-2 py-0.5 text-[12px] text-gold-bright">{openRequests.length}</span>}
        </h2>
        {openRequests.length === 0 ? (
          <p className="mt-2 text-[14px] text-ink/55">No new requests. Requests from the DigiGold page appear here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {openRequests.map((e) => {
              const p = plans.find((x) => x.id === e.planId);
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">
                      {e.name}{" "}
                      <span className={`ml-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${e.status === "new" ? "bg-amber-50 text-amber-800" : "bg-blue-50 text-blue-800"}`}>
                        {e.status === "new" ? "New" : "Contacted"}
                      </span>
                      {e.sample && <DemoBadge />}
                    </p>
                    <p className="text-[13px] text-ink/60">
                      +{e.phone} · {p?.name ?? "Plan removed"} · {formatPrice(e.monthlyAmount)}/month · {formatUpdated(e.createdAt)}
                      {e.termsAccepted && " · accepted Scheme Terms"}
                    </p>
                    {e.message && <p className="mt-1 text-[13px] text-ink/75">“{e.message}”</p>}
                  </div>
                  <div className="flex flex-wrap gap-2 text-[13px]">
                    {!e.sample && (
                      <a
                        href={whatsappHref(`Vanakkam ${e.name}, thank you for your interest in our ${p?.name ?? "savings plan"}.`, e.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 hover:border-maroon"
                      >
                        <WhatsAppIcon aria-hidden className="h-4 w-4" /> Message
                      </a>
                    )}
                    {e.status === "new" && (
                      <form action={setEnrolmentStatus}>
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="status" value="contacted" />
                        <button className="rounded-lg border border-line px-3 py-2 hover:border-maroon">Mark contacted</button>
                      </form>
                    )}
                    <Link
                      href={`/admin/savings/members/new?from=${e.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-maroon px-3 py-2 font-medium text-gold-bright"
                    >
                      <Plus aria-hidden className="h-4 w-4" /> Enrol
                    </Link>
                    <form action={setEnrolmentStatus}>
                      <input type="hidden" name="id" value={e.id} />
                      <input type="hidden" name="status" value="dismissed" />
                      <button className="rounded-lg px-3 py-2 text-ink/55 hover:text-red-700">Dismiss</button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Members */}
      <section aria-labelledby="mem-h" className="mt-10">
        <h2 id="mem-h" className="text-[16px] font-semibold text-ink">Members</h2>
        <form className="mt-3 mb-4 flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-4" role="search">
          <label className="relative min-w-[180px] flex-1">
            <span className="sr-only">Search members</span>
            <Search aria-hidden className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink/45" />
            <input name="q" defaultValue={q} placeholder="Name or mobile" className="w-full rounded-lg border border-line py-2.5 pr-3 pl-9 text-[14px] outline-none focus:border-maroon" />
          </label>
          <select name="plan" defaultValue={plan} aria-label="Plan" className="rounded-lg border border-line bg-white px-3 py-2.5 text-[14px]">
            <option value="">All plans</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select name="status" defaultValue={status} aria-label="Status" className="rounded-lg border border-line bg-white px-3 py-2.5 text-[14px]">
            <option value="">Any status</option>
            {(Object.keys(statusLabel) as MemberStatus[]).map((s) => (
              <option key={s} value={s}>
                {statusLabel[s]}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-[14px] text-ink">
            <input type="checkbox" name="due" value="1" defaultChecked={Boolean(due)} className="h-4 w-4 accent-[#3d0d19]" /> Overdue only
          </label>
          <button type="submit" className="rounded-lg border border-maroon px-4 py-2.5 text-[14px] font-medium text-maroon hover:bg-maroon hover:text-gold-bright">
            Filter
          </button>
          {(q || plan || status || due) && (
            <Link href="/admin/savings" className="px-2 py-2.5 text-[13px] text-ink/60 hover:text-maroon">
              Clear
            </Link>
          )}
        </form>

        {members.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center text-[14px] text-ink/60">
            No members yet. Add one, or enrol someone from a request above.
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center text-[14px] text-ink/60">No members match.</div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[760px] text-left text-[14px]">
              <thead className="bg-ivory text-[11.5px] tracking-wide text-ink/55 uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 text-right font-medium">Monthly</th>
                  <th className="px-4 py-3 font-medium">Paid</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line tabular-nums">
                {list.map(({ m, plan: p, s }) => (
                  <tr key={m.id} className="hover:bg-ivory/50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/savings/members/${m.id}`} className="font-semibold text-maroon hover:underline">
                        {m.name}
                      </Link>
                      {m.sample && <DemoBadge />}
                      <p className="text-[12.5px] text-ink/55">+{m.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-ink/75">{p?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-right">{formatPrice(m.monthlyAmount)}</td>
                    <td className="px-4 py-3">
                      {s.instalmentsPaid}/{p?.months ?? "?"}
                      {m.status === "active" && s.overdue > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11.5px] font-medium text-red-700">
                          <AlertTriangle aria-hidden className="h-3 w-3" /> {s.overdue} due
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatPrice(s.totalPaid)}
                      {p?.type === "weight" && <p className="text-[12px] text-ink/55">{s.totalGrams.toFixed(3)} g</p>}
                    </td>
                    <td className="px-4 py-3 text-[13px]">{statusLabel[m.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {/* Demo data */}
      <section aria-labelledby="demo-h" className="mt-10 rounded-2xl border border-dashed border-violet-300 bg-white p-5">
        <h2 id="demo-h" className="text-[15px] font-semibold text-ink">Demo customers</h2>
        {members.some((m) => m.sample) ? (
          <>
            <p className="mt-1 text-[13.5px] text-ink/65">
              Demo members are marked “Demo”. Their phone numbers are made up, so WhatsApp buttons are switched off for
              them. Demo login: mobile {DEMO_LOGIN.phone}, PIN {DEMO_LOGIN.pin}.
            </p>
            <form action={removeDemoCustomersAction} className="mt-3">
              <ConfirmSubmit
                message="Remove all demo customers, their payments and demo requests? Real members are not touched."
                className="rounded-lg border border-violet-400 px-4 py-2 text-[13.5px] font-medium text-violet-800 hover:bg-violet-50"
              >
                Remove demo customers
              </ConfirmSubmit>
            </form>
          </>
        ) : (
          <>
            <p className="mt-1 text-[13.5px] text-ink/65">
              Add 8 example members with payments, 3 enrolment requests and a demo customer login, to try everything out.
              You can remove them in one click.
            </p>
            <form action={addDemoCustomersAction} className="mt-3">
              <button className="rounded-lg bg-violet-700 px-4 py-2 text-[13.5px] font-medium text-white hover:bg-violet-800">
                Add demo customers
              </button>
            </form>
          </>
        )}
      </section>
    </>
  );
}
