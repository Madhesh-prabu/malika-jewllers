/**
 * SAMPLE CATALOGUE — demo pieces for design review only, NOT current stock.
 *
 * To use real stock: replace `catalogue` with real pieces. Add a photo by
 * placing it in /public/catalogue/ and setting `image`, e.g. "/catalogue/n101.jpg".
 * Without a photo, an illustrated motif (`art`) is shown instead.
 */

import { siteConfig, whatsappHref } from "@/config/site";

export const categories = [
  "Bridal Collections",
  "Gold Necklaces",
  "Haram",
  "Bangles",
  "Jimikki",
  "Chains",
  "Rings",
  "Earrings",
  "Drops & Studs",
  "Mogappu",
  "Dollar Pendants",
  "Kolusu",
] as const;

export type Category = (typeof categories)[number];
export type Metal = "Gold" | "Silver";
export type Purity = "24K" | "22K" | "18K" | "925" | "999";
export type Availability = "showroom" | "order";
export type Art = "necklace" | "bangles" | "jimikki" | "ring" | "chain" | "pendant" | "stud" | "anklet" | "mogappu";

export type Piece = {
  code: string;
  slug: string;
  name: string;
  category: Category;
  metal: Metal;
  purity: Purity;
  /** Gross weight in grams; omit when it varies (e.g. made-to-order sets). */
  weight?: number;
  availability: Availability;
  art: Art;
  image: string;
  description: string;
  /**
   * "live"    = weight × today's rate + making charges + GST (needs a weight)
   * "fixed"   = the amount in `price`
   * "enquiry" = "Price on enquiry"
   */
  priceMode?: PriceMode;
  /** Fixed selling price in ₹ (priceMode "fixed"). */
  price?: number;
  /** Making charges as a % of the metal value (priceMode "live"). */
  makingPercent?: number;
};

export type PriceMode = "live" | "fixed" | "enquiry";

export const purityOptions: Purity[] = ["24K", "22K", "18K", "925", "999"];

export function purityLabel(p: Purity): string {
  switch (p) {
    case "22K":
      return "22K (916)";
    case "18K":
      return "18K (750)";
    case "24K":
      return "24K (999)";
    case "925":
      return "Silver 925";
    case "999":
      return "Silver 999";
  }
}

export const availabilityLabel: Record<Availability, string> = {
  showroom: "Available in showroom",
  order: "Made to order",
};

/** Newest first — the order here is the "Newest" sort order. */
export const catalogue: Piece[] = [
  { code: "DEMO-BR141", slug: "bridal-temple-set", name: "Bridal Temple Set", category: "Bridal Collections", metal: "Gold", purity: "22K", availability: "order", art: "necklace", image: "", description: "A temple-style bridal set with necklace, haram and matching jimikki, crafted to order for the wedding day." },
  { code: "DEMO-N101", slug: "pearl-drop-necklace", name: "Pearl Drop Necklace", category: "Gold Necklaces", metal: "Gold", purity: "22K", weight: 38.4, availability: "showroom", art: "necklace", image: "", description: "A fine gold necklace finished with a fringe of pearl drops and a stone-set centre pendant." },
  { code: "DEMO-B301", slug: "carved-bangle-pair", name: "Carved Bangle Pair", category: "Bangles", metal: "Gold", purity: "22K", weight: 24.6, availability: "showroom", art: "bangles", image: "", description: "A pair of hand-carved bangles with a twisted rope pattern, for everyday wear and festivals alike." },
  { code: "DEMO-N102", slug: "red-stone-kemp-necklace", name: "Red Stone Kemp Necklace", category: "Gold Necklaces", metal: "Gold", purity: "22K", weight: 46.2, availability: "order", art: "necklace", image: "", description: "A traditional kemp necklace set with red and green stones around a Lakshmi centre motif." },
  { code: "DEMO-SL131", slug: "silver-bell-kolusu", name: "Silver Bell Kolusu", category: "Kolusu", metal: "Silver", purity: "925", weight: 42, availability: "showroom", art: "anklet", image: "", description: "A pair of silver anklets with a row of small bells that chime softly with every step." },
  { code: "DEMO-J401", slug: "classic-jimikki", name: "Classic Jimikki", category: "Jimikki", metal: "Gold", purity: "22K", weight: 8.2, availability: "showroom", art: "jimikki", image: "", description: "Bell-shaped jimikki with a pearl fringe — the timeless South Indian earring." },
  { code: "DEMO-H201", slug: "lakshmi-coin-haram", name: "Lakshmi Coin Haram", category: "Haram", metal: "Gold", purity: "22K", weight: 62.5, availability: "order", art: "necklace", image: "", description: "A long haram strung with Lakshmi coins, a favourite for weddings and temple festivals." },
  { code: "DEMO-C501", slug: "rope-chain", name: "Rope Chain", category: "Chains", metal: "Gold", purity: "22K", weight: 12.4, availability: "showroom", art: "chain", image: "", description: "A classic twisted rope chain, light enough for daily wear." },
  { code: "DEMO-R601", slug: "solitaire-style-ring", name: "Solitaire-Style Ring", category: "Rings", metal: "Gold", purity: "18K", weight: 3.6, availability: "showroom", art: "ring", image: "", description: "A slim 18K ring with a single raised stone setting." },
  { code: "DEMO-E701", slug: "chandbali-earrings", name: "Chandbali Earrings", category: "Earrings", metal: "Gold", purity: "22K", weight: 10.8, availability: "showroom", art: "jimikki", image: "", description: "Crescent-moon chandbali earrings with fine filigree and bead drops." },
  { code: "DEMO-D801", slug: "flower-studs", name: "Flower Studs", category: "Drops & Studs", metal: "Gold", purity: "22K", weight: 3.2, availability: "showroom", art: "stud", image: "", description: "Six-petal flower studs, simple and bright for everyday wear." },
  { code: "DEMO-M901", slug: "kemp-mogappu", name: "Kemp Mogappu", category: "Mogappu", metal: "Gold", purity: "22K", weight: 9.4, availability: "order", art: "mogappu", image: "", description: "A kemp-stone mogappu (chain clasp) that turns a plain chain into a festive piece." },
  { code: "DEMO-P951", slug: "lakshmi-dollar-pendant", name: "Lakshmi Dollar Pendant", category: "Dollar Pendants", metal: "Gold", purity: "22K", weight: 4.6, availability: "showroom", art: "pendant", image: "", description: "A round dollar pendant with an embossed Lakshmi, to wear on a chain or thali kodi." },
  { code: "DEMO-B302", slug: "kids-bangle-set", name: "Kids Bangle Set", category: "Bangles", metal: "Gold", purity: "22K", weight: 11.2, availability: "showroom", art: "bangles", image: "", description: "A set of light, smooth-edged bangles sized for little wrists." },
  { code: "DEMO-SL132", slug: "silver-pooja-chain", name: "Silver Fine Chain", category: "Chains", metal: "Silver", purity: "999", weight: 18, availability: "showroom", art: "chain", image: "", description: "A fine-silver chain with a soft, bright finish." },
  { code: "DEMO-R602", slug: "peacock-ring", name: "Peacock Ring", category: "Rings", metal: "Gold", purity: "22K", weight: 5.1, availability: "order", art: "ring", image: "", description: "A peacock-motif ring set with small coloured stones." },
  { code: "DEMO-N103", slug: "mango-mala", name: "Mango Mala", category: "Haram", metal: "Gold", purity: "22K", weight: 58, availability: "order", art: "necklace", image: "", description: "The traditional mango-motif mala (manga malai), made to order in long or short lengths." },
  { code: "DEMO-J402", slug: "silver-oxidised-jimikki", name: "Oxidised Silver Jimikki", category: "Jimikki", metal: "Silver", purity: "925", weight: 14, availability: "showroom", art: "jimikki", image: "", description: "Oxidised silver jimikki with a gold-tone dome and pearl fringe." },
  { code: "DEMO-C502", slug: "24k-coin-chain", name: "24K Fine Gold Chain", category: "Chains", metal: "Gold", purity: "24K", weight: 8, availability: "order", art: "chain", image: "", description: "A delicate chain in pure 24K gold, made to order." },
  { code: "DEMO-D802", slug: "pearl-drops", name: "Pearl Drops", category: "Drops & Studs", metal: "Gold", purity: "18K", weight: 2.8, availability: "showroom", art: "stud", image: "", description: "Light 18K drops with a single hanging pearl." },
  { code: "DEMO-SL133", slug: "silver-kids-kolusu", name: "Kids Silver Kolusu", category: "Kolusu", metal: "Silver", purity: "925", weight: 22, availability: "showroom", art: "anklet", image: "", description: "Small silver anklets with bells, made for children." },
  { code: "DEMO-BR142", slug: "bridal-bangle-set", name: "Bridal Bangle Set", category: "Bridal Collections", metal: "Gold", purity: "22K", availability: "order", art: "bangles", image: "", description: "A full bridal bangle set, matched to the bride's necklace and made to order." },
];

export function pieceBySlug(slug: string): Piece | undefined {
  return catalogue.find((p) => p.slug === slug);
}

/** WhatsApp click-to-chat link asking about one piece. */
export function enquiryHref(p: Pick<Piece, "name" | "code">, whatsappNumber?: string): string {
  return whatsappHref(
    `Hello ${siteConfig.name}, I would like to enquire about the ${p.name} (${p.code}).`,
    whatsappNumber,
  );
}
