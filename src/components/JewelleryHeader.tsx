import BrandLogo from "@/components/BrandLogo";
import { formatPrice } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import type { Rates } from "@/lib/store";

/** A showroom-style rate board: deep wine velvet, double gold frame, metallic title band. */
function RateCard({
  title,
  tone,
  children,
  className = "",
}: {
  title: string;
  tone: "gold" | "silver";
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 border-[#7a1a30] bg-[radial-gradient(ellipse_at_50%_0%,#7a1a30_0%,#3d0d19_70%)] shadow-[0_30px_60px_-24px_rgba(61,13,25,0.85)] sm:rounded-3xl ${className}`}
    >
      <span aria-hidden className="lattice-dark pointer-events-none absolute inset-0" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[3px] rounded-[13px] border border-gold/30 sm:inset-[5px] sm:rounded-[19px]"
      />
      <p
        className={`${tone === "gold" ? "foil-band" : "silver-band"} relative py-2 text-center text-[11px] font-bold tracking-[0.3em] text-maroon uppercase sm:py-3 sm:text-[15px] sm:tracking-[0.4em]`}
      >
        {title}
      </p>
      <div className="relative flex flex-1 flex-col justify-center px-3 py-2 sm:px-8 sm:py-5">{children}</div>
    </div>
  );
}

const priceCls = "font-serif font-black lining-nums tabular-nums leading-none";
const priceSize = "text-[21px] min-[400px]:text-[24px] sm:text-[36px] lg:text-[40px]";

function GoldCard({ rates }: { rates: Rates }) {
  return (
    <RateCard title="Gold" tone="gold" className="slide-in-left [animation-delay:120ms]">
      <dl className="divide-y divide-gold/20">
        {rates.gold.map((g) => (
          <div
            key={g.karat}
            className="flex flex-col items-center py-2.5 sm:flex-row sm:justify-between sm:gap-4 sm:py-[18px]"
          >
            <dt className="rounded-full bg-gold-bright px-2.5 py-[1px] text-[10px] font-bold tracking-[0.1em] text-maroon sm:px-3.5 sm:py-0.5 sm:text-[13px]">
              {g.karat}
            </dt>
            <dd className={`${priceCls} ${priceSize} mt-1.5 text-[#f7cf55] sm:mt-0`}>{formatPrice(g.price)}</dd>
          </div>
        ))}
      </dl>
    </RateCard>
  );
}

function SilverCard({ rates }: { rates: Rates }) {
  const rows = [
    { label: "Per gram", value: rates.silverPerGram },
    { label: "Per kg", value: rates.silverPerKg },
  ];
  return (
    <RateCard title="Silver" tone="silver" className="slide-in-right [animation-delay:120ms]">
      <dl className="divide-y divide-gold/20 text-center">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-col items-center py-3.5 sm:py-[26px]">
            <dt className="rounded-full bg-[#e6e3de] px-2.5 py-[1px] text-[10px] font-bold tracking-[0.1em] text-maroon uppercase sm:px-3.5 sm:py-0.5 sm:text-[13px]">
              {r.label}
            </dt>
            <dd className={`${priceCls} ${priceSize} mt-2 text-[#f1efea] sm:mt-3`}>{formatPrice(r.value)}</dd>
          </div>
        ))}
      </dl>
    </RateCard>
  );
}

/**
 * Yellow "rate stage": a big logo between full-size gold and silver boards.
 * Phones and tablets show the logo on top with the two boards side by side below;
 * from `lg` up all three sit on one row.
 */
export default function JewelleryHeader({ rates }: { rates: Rates }) {
  return (
    <header id="rates" className="scroll-mt-4">
      <div aria-hidden className="foil-band h-1" />
      <div className="rate-stage relative px-3 pt-10 pb-10 sm:px-8 sm:pt-14 sm:pb-12">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 items-stretch gap-3 sm:gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-11">
          <div className="flex">
            <GoldCard rates={rates} />
          </div>

          <div className="fade-up col-span-2 row-start-1 mb-8 flex items-center justify-center sm:mb-12 lg:col-span-1 lg:col-start-2 lg:mb-0">
            <BrandLogo />
          </div>

          <div className="flex">
            <SilverCard rates={rates} />
          </div>
        </div>

        <p className="relative mt-6 px-4 text-center text-[8.5px] tracking-[0.3em] text-maroon/70 uppercase sm:text-[10px]">
          {rates.note}
          {rates.updatedAt && <> · Updated {formatUpdated(rates.updatedAt)}</>}
        </p>

        <div aria-hidden className="scallop-up absolute inset-x-0 bottom-0" />
      </div>
    </header>
  );
}
