import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Info } from "lucide-react";
import PieceImage from "@/components/PieceImage";
import { WhatsAppIcon } from "@/components/icons";
import { availabilityLabel, enquiryHref, purityLabel } from "@/config/catalogue";
import { formatPrice } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import { GST_PERCENT, priceOf } from "@/lib/pricing";
import { getPublishedPiece, getPublishedPieces, getStore } from "@/lib/store";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const piece = await getPublishedPiece((await params).slug);
  return piece ? { title: piece.name, description: piece.description } : {};
}

export default async function PiecePage({ params }: Params) {
  const piece = await getPublishedPiece((await params).slug);
  if (!piece) notFound();
  const { contact, rates } = await getStore();
  const price = priceOf(piece, rates);

  const related = (await getPublishedPieces()).filter((p) => p.category === piece.category && p.slug !== piece.slug).slice(0, 3);

  const specs: [string, string][] = [
    ["Code", piece.code],
    ["Category", piece.category],
    ["Metal", piece.metal],
    ["Purity", purityLabel(piece.purity)],
    ["Gross weight", piece.weight !== undefined ? `${piece.weight} g` : "Varies by design"],
    ["Availability", availabilityLabel[piece.availability]],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-20 sm:px-8 sm:pt-8">
      <Link
        href={`/collections?category=${encodeURIComponent(piece.category)}`}
        className="inline-flex items-center gap-1 text-[11px] tracking-[0.2em] text-ink/65 uppercase outline-none hover:text-maroon focus-visible:text-maroon"
      >
        <ChevronLeft aria-hidden strokeWidth={1.5} className="h-3.5 w-3.5" />
        {piece.category}
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-14">
        <div className="fade-up relative">
          <PieceImage
            piece={piece}
            priority
            sizes="(min-width: 768px) 520px, 100vw"
            className="aspect-[4/5] shadow-[0_24px_50px_-26px_rgba(61,13,25,0.75)]"
          />
          {piece.sample && (
  <span className="absolute top-4 left-4 bg-ivory/90 px-2 py-1 text-[10px] font-medium tracking-[0.2em] text-ink/70 uppercase">
            Sample
          </span>
          )}
        </div>

        <div className="fade-up [animation-delay:100ms] md:pt-4">
          <p className="text-[11px] tracking-[0.24em] text-ink/55 uppercase">
            {piece.code} · {piece.metal === "Gold" ? `Gold · ${purityLabel(piece.purity)}` : purityLabel(piece.purity)}
          </p>
          <h1 className="mt-3 font-serif text-[34px] leading-tight text-maroon sm:text-[46px]">{piece.name}</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{piece.description}</p>

          {price.mode === "enquiry" ? (
            <p className="mt-6 font-serif text-[22px] text-maroon">Price on enquiry</p>
          ) : (
            <div className="mt-6">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-serif text-[36px] leading-none text-maroon tabular-nums sm:text-[42px]">
                  {formatPrice(price.total)}
                </span>
                <span className="text-[13px] text-ink/60">incl. {GST_PERCENT}% GST</span>
              </p>
              {price.mode === "live" && (
                <details className="group mt-4 rounded-xl border border-line bg-white/70 px-4 py-3 text-[14px]">
                  <summary className="cursor-pointer text-[13px] font-medium text-maroon">
                    Price breakdown at today&apos;s rate
                  </summary>
                  <dl className="mt-3 space-y-1.5 tabular-nums">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink/65">
                        {piece.metal} value ({price.weight} g × {formatPrice(price.ratePerGram)}/g)
                      </dt>
                      <dd>{formatPrice(price.metalValue)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink/65">Making charges ({price.makingPercent}%)</dt>
                      <dd>{formatPrice(price.making)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink/65">GST ({GST_PERCENT}%)</dt>
                      <dd>{formatPrice(price.gst)}</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-line pt-1.5 font-semibold">
                      <dt>Total</dt>
                      <dd className="text-maroon">{formatPrice(price.total)}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-[12px] text-ink/55">
                    Based on the rate {rates.updatedAt ? `updated ${formatUpdated(rates.updatedAt)}` : "shown on this site"}.
                    The final price is confirmed at the showroom by actual weight.
                  </p>
                </details>
              )}
            </div>
          )}

          <dl className="mt-8 divide-y divide-line border-y border-line">
            {specs.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-[14px]">
                <dt className="text-[11px] tracking-[0.2em] text-ink/55 uppercase">{k}</dt>
                <dd className="text-right text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          <a
            href={enquiryHref(piece, contact.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-gold bg-maroon px-7 py-3.5 text-[12px] font-semibold tracking-[0.2em] text-gold-bright uppercase shadow-[0_14px_30px_-14px_rgba(61,13,25,0.8)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            <WhatsAppIcon aria-hidden className="h-5 w-5" />
            Enquire on WhatsApp
            <span className="sr-only">(opens in a new tab)</span>
          </a>

          {piece.sample && (
          <p className="mt-5 flex items-start gap-1.5 text-[12.5px] text-ink/55">
            <Info aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            Sample piece for design review — not current stock.
          </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-20">
          <h2 id="related-title" className="font-serif text-[26px] text-maroon sm:text-[32px]">
            More in {piece.category}
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
            {related.map((p) => (
              <li key={p.slug} className="group">
                <Link href={`/collections/${p.slug}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-gold">
                  <PieceImage piece={p} sizes="(min-width: 640px) 300px, 45vw" className="aspect-[4/5]" />
                  <p className="mt-3 font-serif text-[18px] text-maroon group-hover:underline">{p.name}</p>
                  <p className="text-[11px] tracking-[0.18em] text-ink/55 uppercase">{p.code}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
