import { Noto_Sans_Tamil } from "next/font/google";

/** Tamil script for the welcome line and the footer watermark. */
export const tamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["500", "700"],
  display: "swap",
});
