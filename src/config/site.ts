/**
 * Central business configuration for the BM Mallika Jewellery demo site.
 *
 * Every business detail that may change lives here — rates, social links,
 * contact numbers and copy. Edit this file; no component changes are needed.
 */

export const siteConfig = {
  name: "BM Mallika Jewellers",
  shortName: "BM Mallika",
  /** Official logo (in /public). Replace with a higher-resolution file when available. */
  logo: { src: "/brand/logo-hd.jpg", width: 960, height: 960 },
  tagline: "Jewellery for life's precious moments.",

  /**
   * DEMO RATES — indicative values for demonstration only.
   * These are NOT live market rates. Replace with real values, or wire
   * `rates` to a data source (API/CMS) when one is available.
   */
  rates: {
    /** Gold by purity, ₹ per gram. Shown in this order. */
    gold: [
      { karat: "24K", price: 14455 },
      { karat: "22K", price: 13250 },
      { karat: "18K", price: 10840 },
    ],
    silver: 185, // ₹ per gram
    silverPerKg: 185000, // ₹ per kilogram
    note: "Indicative rates",
  },

  location: "Sattur",

  /** Official Instagram profile. */
  instagramHandle: "bm_mallika_jewellers",
  instagramUrl: "https://www.instagram.com/bm_mallika_jewellers/",

  /** Phone shown to visitors, and the WhatsApp number (digits only, with country code). */
  phoneDisplay: "+91 98656 83344",
  whatsappNumber: "919865683344",
  whatsappMessage: "Hello BM Mallika Jewellers, I would like to know more.",

  /**
   * DigiGold integration hook. When a real DigiGold provider is ready,
   * set `providerUrl` and the DigiGold page will link to it.
   */
  digiGold: {
    providerUrl: "",
  },

  /** Showroom address and hours. */
  address: "20, Main Road, Sattur, Tamil Nadu 626203, India",
  hours: "Opening hours to be confirmed by the showroom",

  /**
   * Home-page collections showcase. Add a photo for each by placing it in
   * /public/collections/ and setting `image`, e.g. "/collections/necklace.jpg".
   * Without a photo, an illustrated motif is shown instead.
   */
  showcase: [
    { name: "Necklaces", category: "Gold Necklaces", art: "necklace", image: "" },
    { name: "Bangles", category: "Bangles", art: "bangles", image: "" },
    { name: "Jimikki", category: "Jimikki", art: "jimikki", image: "" },
    { name: "Rings", category: "Rings", art: "ring", image: "" },
  ],

  /** Collection names listed in the footer; each opens that category in the catalogue. */
  collections: ["Bridal Collections", "Gold Necklaces", "Haram", "Bangles", "Jimikki", "Chains", "Rings"],
} as const;

export function formatPrice(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatRate(value: number): string {
  return `${formatPrice(value)}/g`;
}

export function whatsappHref(
  message: string = siteConfig.whatsappMessage,
  whatsappNumber: string = siteConfig.whatsappNumber,
): string {
  const text = encodeURIComponent(message);
  const number = whatsappNumber.replace(/\D/g, "");
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}
