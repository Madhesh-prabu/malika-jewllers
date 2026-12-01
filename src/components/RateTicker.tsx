import { formatPrice, formatRate, siteConfig } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import type { Rates } from "@/lib/store";

export default function RateTicker({ rates }: { rates: Rates }) {
  const goldItems = rates.gold.map((g) => `Gold ${g.karat} ${formatRate(g.price)}`);
  const updated = rates.updatedAt ? `Updated ${formatUpdated(rates.updatedAt)}` : null;
  const items = [
    ...goldItems,
    `Silver ${formatRate(rates.silverPerGram)}`,
    `Silver ${formatPrice(rates.silverPerKg)}/kg`,
    siteConfig.name,
    rates.note,
    ...(updated ? [updated] : []),
  ].filter(Boolean);

  // Repeated so a single group is always wider than the viewport.
  const repeated = [...items, ...items, ...items];
  const group = (
    <div className="flex shrink-0 items-center">
      {repeated.map((item, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-5 sm:px-7">{item}</span>
          <span aria-hidden className="text-[7px] text-gold">
            ◆
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="ticker relative overflow-hidden bg-maroon text-ivory/90">
      <p className="sr-only">
        {rates.note}: {goldItems.join(", ")}, Silver {formatRate(rates.silverPerGram)} (
        {formatPrice(rates.silverPerKg)}/kg).{updated && ` ${updated}.`}
      </p>
      <div
        aria-hidden
        className="ticker-track flex w-max py-[7px] text-[10px] font-medium tracking-[0.24em] uppercase sm:text-[10.5px]"
      >
        {group}
        {group}
      </div>
    </div>
  );
}
