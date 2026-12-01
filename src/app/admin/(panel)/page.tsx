import Link from "next/link";
import { AlertTriangle, ArrowRight, Coins, Eye, EyeOff, Gem, Plus, TrendingUp } from "lucide-react";
import AnalyticsPanel from "@/components/admin/AnalyticsPanel";
import PageHeading from "@/components/admin/PageHeading";
import { formatPrice } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import { summarise, todayKey } from "@/lib/savings-calc";
import { getStore } from "@/lib/store";

export const metadata = { title: "Dashboard" };

const card = "rounded-2xl border border-line bg-white p-6 shadow-[0_10px_30px_-24px_rgba(61,13,25,0.5)]";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const r = Number((await searchParams).range);
  const range = [7, 30, 90].includes(r) ? r : 30;
  const { rates, pieces, digiGold, rateHistory, savings } = await getStore();
  const published = pieces.filter((p) => p.published).length;
  const samples = pieces.filter((p) => p.sample).length;
  const updatedToday =
    rates.updatedAt &&
    new Date(rates.updatedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) ===
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });

  return (
    <>
      <PageHeading title="Dashboard" description="Everything shown on the website is managed from here." />

      {!updatedToday && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-[14px] text-amber-900">
          <p className="flex items-center gap-2">
            <AlertTriangle aria-hidden className="h-4 w-4 shrink-0" />
            {rates.updatedAt
              ? `Today's rates have not been updated yet (last update ${formatUpdated(rates.updatedAt)}).`
              : "The website is still showing the demo rates. Enter today's rates."}
          </p>
          <Link href="/admin/rates" className="font-semibold underline underline-offset-4">
            Update rates
          </Link>
        </div>
      )}

      <AnalyticsPanel range={range} pieces={pieces} />

      <h2 className="mb-4 font-serif text-[24px] text-maroon">Shop</h2>
      <div className="grid gap-5 md:grid-cols-2">
        <section className={card} aria-labelledby="d-rates">
          <div className="flex items-center justify-between">
            <h2 id="d-rates" className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <TrendingUp aria-hidden className="h-5 w-5 text-gold" /> Today&apos;s rates
            </h2>
            <Link href="/admin/rates" className="text-[13px] font-medium text-maroon hover:underline">
              Edit
            </Link>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]">
            {rates.gold.map((g) => (
              <div key={g.karat} className="flex justify-between border-b border-line pb-2">
                <dt className="text-ink/60">Gold {g.karat}</dt>
                <dd className="font-semibold text-maroon">{formatPrice(g.price)}/g</dd>
              </div>
            ))}
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-ink/60">Silver</dt>
              <dd className="font-semibold text-maroon">{formatPrice(rates.silverPerGram)}/g</dd>
            </div>
            <div className="col-span-2 flex justify-between">
              <dt className="text-ink/60">Silver per kg</dt>
              <dd className="font-semibold text-maroon">{formatPrice(rates.silverPerKg)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[12.5px] text-ink/55">
            {rates.updatedAt ? `Last updated ${formatUpdated(rates.updatedAt)}` : "Demo values — never updated"}
          </p>
        </section>

        <section className={card} aria-labelledby="d-products">
          <div className="flex items-center justify-between">
            <h2 id="d-products" className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <Gem aria-hidden className="h-5 w-5 text-gold" /> Products
            </h2>
            <Link href="/admin/products" className="text-[13px] font-medium text-maroon hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              { label: "Total", value: pieces.length, Icon: Gem },
              { label: "On website", value: published, Icon: Eye },
              { label: "Hidden", value: pieces.length - published, Icon: EyeOff },
            ].map(({ label, value, Icon }) => (
              <div key={label} className="rounded-xl bg-ivory px-2 py-4">
                <Icon aria-hidden className="mx-auto h-4 w-4 text-ink/45" />
                <p className="mt-1 font-serif text-[28px] leading-none text-maroon">{value}</p>
                <p className="mt-1 text-[12px] text-ink/60">{label}</p>
              </div>
            ))}
          </div>
          {samples > 0 && (
            <p className="mt-4 text-[12.5px] text-ink/55">
              {samples} sample product{samples === 1 ? "" : "s"} still listed — replace them with real stock.
            </p>
          )}
        </section>

        <section className={card} aria-labelledby="d-digi">
          <div className="flex items-center justify-between">
            <h2 id="d-digi" className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              <Coins aria-hidden className="h-5 w-5 text-gold" /> Gold savings scheme
            </h2>
            <Link href="/admin/savings" className="text-[13px] font-medium text-maroon hover:underline">
              Manage
            </Link>
          </div>
          {(() => {
            const today = todayKey();
            const month = today.slice(0, 7);
            const activeMembers = savings.members.filter((m) => m.status === "active");
            const overdue = activeMembers.filter(
              (m) => summarise(m, savings.plans.find((p) => p.id === m.planId), today).overdue > 0,
            ).length;
            const collected = savings.members.reduce(
              (a, m) => a + m.payments.filter((p) => p.date.startsWith(month)).reduce((x, p) => x + p.amount, 0),
              0,
            );
            const requests = savings.enrolments.filter((e) => e.status === "new").length;
            return (
              <dl className="mt-4 grid grid-cols-2 gap-3 text-[14px]">
                <div className="rounded-xl bg-ivory px-3 py-2.5">
                  <dt className="text-[12px] text-ink/60">Active members</dt>
                  <dd className="font-serif text-[22px] text-maroon">{activeMembers.length}</dd>
                </div>
                <div className="rounded-xl bg-ivory px-3 py-2.5">
                  <dt className="text-[12px] text-ink/60">Collected this month</dt>
                  <dd className="font-serif text-[22px] text-maroon">{formatPrice(collected)}</dd>
                </div>
                <div className="rounded-xl bg-ivory px-3 py-2.5">
                  <dt className="text-[12px] text-ink/60">New requests</dt>
                  <dd className={`font-serif text-[22px] ${requests ? "text-amber-700" : "text-maroon"}`}>{requests}</dd>
                </div>
                <div className="rounded-xl bg-ivory px-3 py-2.5">
                  <dt className="text-[12px] text-ink/60">Overdue members</dt>
                  <dd className={`font-serif text-[22px] ${overdue ? "text-red-700" : "text-maroon"}`}>{overdue}</dd>
                </div>
              </dl>
            );
          })()}
          <p className="mt-3 text-[12.5px] text-ink/55">
            Online provider:{" "}
            {digiGold.enabled && digiGold.providerUrl ? digiGold.providerName || "on" : "not connected"} ·{" "}
            <Link href="/admin/digigold" className="underline-offset-4 hover:underline">
              settings
            </Link>
          </p>
        </section>

        <section className={card} aria-labelledby="d-quick">
          <h2 id="d-quick" className="text-[15px] font-semibold text-ink">
            Quick actions
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {[
              { href: "/admin/rates", label: "Enter today's gold & silver rates" },
              { href: "/admin/products/new", label: "Add a new product", Icon: Plus },
              { href: "/admin/settings", label: "Change phone, WhatsApp or address" },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="flex items-center justify-between py-3 text-[14px] text-ink hover:text-maroon"
                >
                  {l.label}
                  <ArrowRight aria-hidden className="h-4 w-4 text-ink/40" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {rateHistory.length > 0 && (
        <section className={`${card} mt-5`} aria-labelledby="d-hist">
          <h2 id="d-hist" className="text-[15px] font-semibold text-ink">
            Recent rate updates
          </h2>
          <ul className="mt-3 divide-y divide-line text-[13.5px]">
            {rateHistory.slice(0, 5).map((h) => (
              <li key={h.at} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span className="text-ink/60">{formatUpdated(h.at)}</span>
                <span className="text-ink">
                  {h.gold.map((g) => `${g.karat} ${formatPrice(g.price)}`).join(" · ")} · Silver{" "}
                  {formatPrice(h.silverPerGram)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
