import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import TrafficChart from "@/components/admin/TrafficChart";
import { getReport, type EventName } from "@/lib/analytics";
import type { StoredPiece } from "@/lib/store";

const card = "rounded-2xl border border-line bg-white p-6 shadow-[0_10px_30px_-24px_rgba(61,13,25,0.5)]";

const pageNames: Record<string, string> = {
  "/": "Home",
  "/collections": "Collections",
  "/gold-savings": "Gold savings scheme",
  "/gold-savings/terms": "Scheme Terms",
  "/digigold": "Gold savings scheme (old link)",
  "/about": "About us",
};

const eventLabels: Record<EventName, string> = {
  whatsapp_chat: "WhatsApp chats started",
  product_enquiry: "Product enquiries (WhatsApp)",
  scheme_enrol: "Savings scheme requests",
  call: "Phone calls tapped",
  instagram: "Instagram visits",
  digigold: "Went to DigiGold provider",
};

function Delta({ now, before }: { now: number; before: number }) {
  if (before === 0 && now === 0) return <span className="text-[12.5px] text-ink/45">No data yet</span>;
  if (before === 0) return <span className="text-[12.5px] text-ink/55">New this period</span>;
  const pct = Math.round(((now - before) / before) * 100);
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[12.5px] font-medium ${pct > 0 ? "text-green-700" : pct < 0 ? "text-red-700" : "text-ink/55"}`}>
      <Icon aria-hidden className="h-3.5 w-3.5" />
      {pct > 0 ? "+" : ""}
      {pct}% <span className="font-normal text-ink/50">vs previous</span>
    </span>
  );
}

function BarList({ title, rows, empty }: { title: string; rows: { label: React.ReactNode; value: number; key: string }[]; empty: string }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <section className={card} aria-label={title}>
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      {rows.length === 0 || rows.every((r) => r.value === 0) ? (
        <p className="mt-3 text-[13.5px] text-ink/55">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {rows.map((r) => (
            <li key={r.key} className="relative flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-[13.5px]">
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 rounded-md bg-[#9b3a4f]/12"
                style={{ width: `${(r.value / max) * 100}%` }}
              />
              <span className="relative min-w-0 truncate text-ink">{r.label}</span>
              <span className="relative font-semibold text-ink tabular-nums">{r.value.toLocaleString("en-IN")}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AnalyticsPanel({ range, pieces }: { range: number; pieces: StoredPiece[] }) {
  const r = await getReport(range);
  const nameOf = (slug: string) => pieces.find((p) => p.slug === slug)?.name ?? slug;

  const kpis = [
    { label: "Visitors", value: r.totals.visitors, before: r.previous.visitors, hint: "Unique people per day" },
    { label: "Page views", value: r.totals.views, before: r.previous.views, hint: "Pages opened" },
    { label: "Product views", value: r.totals.productViews, before: r.previous.productViews, hint: "Product pages opened" },
    { label: "Enquiries", value: r.totals.enquiries, before: r.previous.enquiries, hint: "WhatsApp chats, product enquiries & calls" },
  ];

  return (
    <section aria-labelledby="an-h" className="mb-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="an-h" className="font-serif text-[24px] text-maroon">Website analytics</h2>
          <p className="text-[13px] text-ink/55">Cookie-free and private. Your own visits while signed in are not counted.</p>
        </div>
        <nav aria-label="Date range" className="inline-flex rounded-lg border border-line bg-white p-1">
          {[7, 30, 90].map((d) => (
            <Link
              key={d}
              href={`/admin?range=${d}`}
              scroll={false}
              aria-current={range === d ? "true" : undefined}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium ${range === d ? "bg-maroon text-gold-bright" : "text-ink/60 hover:text-ink"}`}
            >
              {d} days
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className={`${card} p-5`}>
            <p className="text-[13px] text-ink/60">{k.label}</p>
            <p className="mt-1 font-serif text-[34px] leading-none text-maroon tabular-nums">{k.value.toLocaleString("en-IN")}</p>
            <p className="mt-2">
              <Delta now={k.value} before={k.before} />
            </p>
            <p className="mt-1 text-[11.5px] text-ink/45">{k.hint}</p>
          </div>
        ))}
      </div>

      <div className={`${card} mt-4`}>
        <TrafficChart series={r.series} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <BarList
          title="Most viewed products"
          empty="No product pages opened yet."
          rows={r.products.map(([slug, n]) => ({
            key: slug,
            value: n,
            label: (
              <Link href={`/collections/${slug}`} target="_blank" className="hover:underline">
                {nameOf(slug)}
              </Link>
            ),
          }))}
        />
        <BarList
          title="Customer actions"
          empty="No clicks yet."
          rows={r.events.map(([e, n]) => ({ key: e, value: n, label: eventLabels[e] }))}
        />
        <BarList
          title="Top pages"
          empty="No visits recorded yet."
          rows={r.pages.map(([p, n]) => ({
            key: p,
            value: n,
            label: pageNames[p] ?? (p.startsWith("/collections/") ? `Product: ${nameOf(p.split("/")[2])}` : p),
          }))}
        />
        <BarList
          title="Where visitors come from"
          empty="No visits recorded yet."
          rows={r.referrers.map(([h, n]) => ({
            key: h,
            value: n,
            label: h === "Direct" ? "Direct / WhatsApp / typed link" : h,
          }))}
        />
        <BarList
          title="Devices"
          empty="No visits recorded yet."
          rows={r.devices.map(([d, n]) => ({ key: d, value: n, label: d }))}
        />
      </div>
    </section>
  );
}
