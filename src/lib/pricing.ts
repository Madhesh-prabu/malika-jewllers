import type { Piece } from "@/config/catalogue";

/** GST on gold and silver jewellery in India. */
export const GST_PERCENT = 3;

/** Default making charges used for new products and the sample catalogue. */
export const DEFAULT_MAKING = { Gold: 12, Silver: 8 } as const;

type RateInput = { gold: { karat: string; price: number }[]; silverPerGram: number };

export type PriceBreakdown =
  | { mode: "enquiry" }
  | { mode: "fixed"; total: number }
  | {
      mode: "live";
      total: number;
      ratePerGram: number;
      weight: number;
      metalValue: number;
      makingPercent: number;
      making: number;
      gst: number;
    };

/** ₹ per gram for a piece's metal and purity, from today's rates. */
export function rateFor(piece: Pick<Piece, "metal" | "purity">, rates: RateInput): number | null {
  if (piece.metal === "Silver") return rates.silverPerGram || null;
  return rates.gold.find((g) => g.karat === piece.purity)?.price ?? null;
}

const round = (n: number) => Math.round(n);

export function priceOf(
  piece: Pick<Piece, "metal" | "purity" | "weight" | "priceMode" | "price" | "makingPercent">,
  rates: RateInput,
): PriceBreakdown {
  const mode = piece.priceMode ?? "enquiry";
  if (mode === "fixed" && piece.price && piece.price > 0) return { mode: "fixed", total: round(piece.price) };
  if (mode === "live" && piece.weight && piece.weight > 0) {
    const ratePerGram = rateFor(piece, rates);
    if (ratePerGram) {
      const makingPercent = piece.makingPercent ?? DEFAULT_MAKING[piece.metal];
      const metalValue = round(piece.weight * ratePerGram);
      const making = round((metalValue * makingPercent) / 100);
      const gst = round(((metalValue + making) * GST_PERCENT) / 100);
      return {
        mode: "live",
        total: metalValue + making + gst,
        ratePerGram,
        weight: piece.weight,
        metalValue,
        makingPercent,
        making,
        gst,
      };
    }
  }
  return { mode: "enquiry" };
}

/** The price to show, or null for "Price on enquiry". */
export function priceTotal(...args: Parameters<typeof priceOf>): number | null {
  const p = priceOf(...args);
  return p.mode === "enquiry" ? null : p.total;
}
