import type { Metadata } from "next";
import AboutSection from "@/components/AboutSection";
import { getContact } from "@/lib/store";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story and tradition of BM Mallika Jewellery.",
};

export default async function AboutPage() {
  return <AboutSection contact={await getContact()} />;
}
