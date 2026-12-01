import Image from "next/image";
import Link from "next/link";
import {
  AnkletArt,
  BanglesArt,
  ChainArt,
  JimikkiArt,
  MogappuArt,
  NecklaceArt,
  PendantArt,
  RingArt,
  StudArt,
} from "@/components/icons";
import { Lotus } from "@/components/Ornament";
import type { HomeSettings } from "@/lib/store";

const artMap = {
  necklace: NecklaceArt,
  bangles: BanglesArt,
  jimikki: JimikkiArt,
  ring: RingArt,
  chain: ChainArt,
  pendant: PendantArt,
  stud: StudArt,
  anklet: AnkletArt,
  mogappu: MogappuArt,
} as const;

/**
 * Temple-arch frames for the main collections. Each shows a photo when one is
 * configured, otherwise an illustrated motif; tapping opens a WhatsApp enquiry.
 */
export default function CollectionShowcase({ showcase }: { showcase: HomeSettings["showcase"] }) {
  if (!showcase.show || showcase.items.length === 0) return null;
  return (
    <section aria-labelledby="collections-title" className="px-4 pb-16 sm:px-8 sm:pb-24">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <Lotus className="mx-auto h-6 w-12" />
          <h2 id="collections-title" className="mt-3 font-serif text-[26px] text-maroon sm:text-[36px]">
            {showcase.title}
          </h2>
          <p className="mt-2 text-[13.5px] text-ink/65 sm:text-[15px]">
            {showcase.subtitle}
          </p>
        </div>

        <ul className="mt-8 flex flex-wrap justify-center gap-4 sm:mt-12 sm:gap-6">
          {showcase.items.map((item, i) => {
            const Art = artMap[item.art as keyof typeof artMap];
            return (
              <li key={item.id} className="fade-up w-[calc(50%-8px)] sm:w-[calc(25%-18px)]" style={{ animationDelay: `${i * 90}ms` }}>
                <Link
                  href={`/collections?category=${encodeURIComponent(item.category)}`}
                  aria-label={`Browse ${item.name}`}
                  className="group block outline-none"
                >
                  {/* arch frame */}
                  <span className="block rounded-t-full rounded-b-2xl bg-gradient-to-b from-gold-bright via-gold to-[#a97b22] p-[3px] shadow-[0_18px_36px_-20px_rgba(61,13,25,0.6)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5">
                    <span className="relative block aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[13px] bg-[radial-gradient(ellipse_at_50%_35%,#6e1b2e_0%,#3d0d19_70%)]">
                      {item.image ? (
                        <Image
                          src={item.image}
                          unoptimized={/^(\/api\/uploads\/|https:)/.test(item.image)}
                          alt={item.name}
                          fill
                          sizes="(min-width: 640px) 220px, 45vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <>
                          <span aria-hidden className="absolute inset-[7px] rounded-t-full rounded-b-[9px] border border-gold/35" />
                          <span className="absolute inset-0 flex items-center justify-center">
                            {Art && (
                              <Art className="h-[46%] w-[46%] text-gold-bright transition-transform duration-700 ease-out group-hover:scale-110" />
                            )}
                          </span>
                        </>
                      )}
                      <span
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#250710]/90 to-transparent"
                      />
                      <span className="absolute inset-x-0 bottom-3 text-center font-serif text-[16px] text-ivory sm:bottom-4 sm:text-[19px]">
                        {item.name}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
