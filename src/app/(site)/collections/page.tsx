import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { tamil } from "@/app/fonts";
import CatalogueBrowser from "@/components/CatalogueBrowser";
import { siteConfig } from "@/config/site";
import { priceTotal } from "@/lib/pricing";
import { getStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Collections",
  description: `Gold and silver jewellery collections at ${siteConfig.name}, ${siteConfig.location}.`,
};

export default async function CollectionsPage() {
  const { pieces, contact, rates } = await getStore();
  const published = pieces.filter((p) => p.published).map((p) => ({ ...p, priceTotal: priceTotal(p, rates) }));
  return (
    <>
      <section className="relative overflow-hidden px-4 pt-6 pb-10 sm:px-8 sm:pt-8 sm:pb-14">
        {/* Tamil watermark — நகைகள் (jewellery) */}
        <span
          aria-hidden
          className={`${tamil.className} pointer-events-none absolute top-[-0.18em] right-[-3%] text-[clamp(110px,22vw,300px)] leading-none font-bold whitespace-nowrap text-maroon/[0.045] select-none`}
        >
          நகைகள்
        </span>

        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-[11px] tracking-[0.2em] text-ink/65 uppercase outline-none hover:text-maroon focus-visible:text-maroon"
          >
            <ChevronLeft aria-hidden strokeWidth={1.5} className="h-3.5 w-3.5" />
            Home
          </Link>

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="fade-up">
              <p className="flex items-center gap-3 text-[11px] font-medium tracking-[0.3em] text-wine-soft uppercase">
                <span aria-hidden className="h-px w-10 bg-gold" />
                The Catalogue
              </p>
              <h1 className="mt-4 font-serif text-[44px] leading-none text-maroon sm:text-[72px]">
                The <em className="text-wine-soft">Collections</em>
              </h1>
            </div>
            <p className="fade-up max-w-sm text-[14.5px] leading-relaxed text-ink/70 [animation-delay:120ms] sm:text-[15.5px]">
              Gold and silver jewellery for every day, every festival and every wedding. Prices follow the
              day&apos;s gold and silver rate.
            </p>
          </div>
        </div>
      </section>

      <Suspense>
        <CatalogueBrowser pieces={published} whatsappNumber={contact.whatsappNumber} />
      </Suspense>
    </>
  );
}
