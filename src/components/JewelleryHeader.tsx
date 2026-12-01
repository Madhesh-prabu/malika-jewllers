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
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gold bg-[radial-gradient(ellipse_at_50%_0%,#7a1a30_0%,#3d0d19_70%)] shadow-[0_24px_50px_-22px_rgba(61,13,25,0.75)] sm:rounded-3xl ${className}`}
    >
      <span aria-hidden className="lattice-dark pointer-events-none absolute inset-0" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[3px] rounded-[13px] border border-gold/30 sm:inset-[5px] sm:rounded-[19px]"
      />
      <p
        className={`${tone === "gold" ? "foil-band" : "silver-band"} relative py-1.5 text-center text-[9.5px] font-bold tracking-[0.3em] text-maroon uppercase sm:py-2.5 sm:text-[12px] sm:tracking-[0.4em]`}
      >
        {title}
      </p>
      <div className="relative flex flex-1 flex-col justify-center px-2 py-2 sm:px-6 sm:py-4">{children}</div>
    </div>
  );
}

const priceCls = "font-serif lining-nums tabular-nums leading-none";
const priceSize = "text-[16px] min-[400px]:text-[17.5px] sm:text-[31px]";

function GoldCard({ rates }: { rates: Rates }) {
  return (
    <RateCard title="Gold" tone="gold" className="slide-in-left [animation-delay:120ms]">
      <dl className="divide-y divide-gold/20">
        {rates.gold.map((g) => (
          <div
            key={g.karat}
            className="flex flex-col items-center py-1.5 sm:flex-row sm:justify-between sm:gap-4 sm:py-3.5"
          >
            <dt className="rounded-full bg-gold-bright px-2 py-[1px] text-[8.5px] font-bold tracking-[0.1em] text-maroon sm:px-3 sm:py-0.5 sm:text-[11.5px]">
              {g.karat}
            </dt>
            <dd className={`${priceCls} ${priceSize} foil-gold mt-1 sm:mt-0`}>{formatPrice(g.price)}</dd>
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
          <div key={r.label} className="flex flex-col items-center py-2.5 sm:py-5">
            <dt className="rounded-full bg-[#e6e3de] px-2 py-[1px] text-[8.5px] font-bold tracking-[0.1em] text-maroon uppercase sm:px-3 sm:py-0.5 sm:text-[11px]">
              {r.label}
            </dt>
            <dd className={`${priceCls} ${priceSize} foil-silver mt-1.5 sm:mt-3`}>{formatPrice(r.value)}</dd>
          </div>
        ))}
      </dl>
    </RateCard>
  );
}

export default function JewelleryHeader({ rates }: { rates: Rates }) {
  return (
    <header
      id="rates"
      className="scroll-mt-4 bg-[radial-gradient(ellipse_at_50%_35%,rgba(242,194,78,0.28),transparent_60%)]"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto_1fr] items-stretch gap-2.5 px-3 pt-6 pb-4 min-[400px]:gap-3.5 sm:gap-10 sm:px-8 sm:pt-12 sm:pb-6">
        <div className="flex justify-end">
          <div className="w-full max-w-[300px]">
            <GoldCard rates={rates} />
          </div>
        </div>

        <div className="fade-up flex items-center">
          <BrandLogo />
        </div>

        <div className="flex justify-start">
          <div className="w-full max-w-[300px]">
            <SilverCard rates={rates} />
          </div>
        </div>
      </div>

      <p className="px-4 text-center text-[8.5px] tracking-[0.3em] text-ink/50 uppercase sm:text-[10px]">
        {rates.note}
        {rates.updatedAt && <> Â· Updated {formatUpdated(rates.updatedAt)}</>}
      </p>

      <div aria-hidden className="relative mx-auto mt-5 max-w-5xl px-4 sm:mt-7">
        <div className="h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
        <span className="absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gold bg-maroon" />
      </div>
    </header>
  );
}
