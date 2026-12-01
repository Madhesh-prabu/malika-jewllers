import type { Metadata } from "next";
import DigiGoldSection from "@/components/DigiGoldSection";
import { siteConfig } from "@/config/site";
import { getStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Gold Savings Scheme",
  description: `Save in gold every month with ${siteConfig.name}, ${siteConfig.location}. Gold calculator, savings plans and an online passbook.`,
};

export default async function GoldSavingsPage() {
  const { digiGold, contact, rates, savings } = await getStore();
  return (
    <DigiGoldSection
      digiGold={digiGold}
      contact={contact}
      rates={rates}
      plans={savings.plans.filter((p) => p.active)}
    />
  );
}
