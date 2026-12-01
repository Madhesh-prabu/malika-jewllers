import Link from "next/link";
import { LayoutDashboard, Pencil } from "lucide-react";
import Analytics from "@/components/Analytics";
import JewelleryFooter from "@/components/JewelleryFooter";
import JewelleryHeader from "@/components/JewelleryHeader";
import PageBackdrop from "@/components/PageBackdrop";
import RateTicker from "@/components/RateTicker";
import { isAdmin } from "@/lib/auth";
import { getStore } from "@/lib/store";

// Rates, products and contact details are edited live in the admin panel.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [store, admin] = await Promise.all([getStore(), isAdmin()]);

  return (
    <>
      <PageBackdrop />
      <Analytics digiGoldUrl={store.digiGold.enabled ? store.digiGold.providerUrl : undefined} />
      {admin && (
        <div className="relative z-30 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 bg-[#1b0509] px-4 py-2 text-[12px] text-ivory/85">
          <span className="text-gold-bright">Signed in as admin</span>
          <Link href="/admin" className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <LayoutDashboard aria-hidden className="h-3.5 w-3.5" /> Admin panel
          </Link>
          <Link href="/admin/rates" className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <Pencil aria-hidden className="h-3.5 w-3.5" /> Update today&apos;s rates
          </Link>
          <Link href="/admin/products/new" className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <Pencil aria-hidden className="h-3.5 w-3.5" /> Add product
          </Link>
        </div>
      )}
      <RateTicker rates={store.rates} />
      <JewelleryHeader rates={store.rates} />
      <main className="flex-1">{children}</main>
      <JewelleryFooter contact={store.contact} />
    </>
  );
}
