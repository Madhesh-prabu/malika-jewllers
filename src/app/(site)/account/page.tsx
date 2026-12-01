import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { customerLogout } from "@/app/(site)/account/actions";
import { ChangePinForm } from "@/components/account/CustomerForms";
import PassbookView from "@/components/PassbookView";
import { WhatsAppIcon } from "@/components/icons";
import { siteConfig, whatsappHref } from "@/config/site";
import { currentCustomer } from "@/lib/customer-auth";
import { getStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const phone = await currentCustomer();
  if (!phone) redirect("/account/login");
  const { savings, contact } = await getStore();
  const members = savings.members
    .filter((m) => m.phone === phone)
    .sort((a, b) => Number(b.status === "active") - Number(a.status === "active") || b.createdAt.localeCompare(a.createdAt));
  const name = members[0]?.name.split(" ")[0] ?? "there";

  return (
    <div className="px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.3em] text-wine-soft uppercase">My account</p>
            <h1 className="mt-2 font-serif text-[32px] leading-tight text-maroon sm:text-[44px]">Vanakkam, {name}</h1>
            <p className="mt-1 text-[14px] text-ink/60">Signed in as +{phone.slice(0, 2)} {phone.slice(2)}</p>
          </div>
          <form action={customerLogout}>
            <button className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[13px] text-ink hover:border-maroon hover:text-maroon">
              <LogOut aria-hidden className="h-4 w-4" /> Sign out
            </button>
          </form>
        </div>

        {members.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-[14px] text-ink/65">
            No savings plans are linked to this number yet.{" "}
            <Link href="/gold-savings" className="text-maroon underline">
              See our plans
            </Link>
            .
          </p>
        ) : (
          <div className="mt-8 space-y-14">
            {members.map((m) => (
              <section key={m.id} aria-label={savings.plans.find((p) => p.id === m.planId)?.name ?? "Savings plan"}>
                <PassbookView member={m} plan={savings.plans.find((p) => p.id === m.planId)} headingLevel={3} />
              </section>
            ))}
          </div>
        )}

        <section aria-labelledby="pin-h" className="mt-14 rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h2 id="pin-h" className="font-serif text-[22px] text-maroon">
            Change your PIN
          </h2>
          <p className="mt-1 mb-5 text-[13.5px] text-ink/60">Choose a 6-digit PIN only you know. Don&apos;t share it with anyone.</p>
          <ChangePinForm />
        </section>

        <a
          href={whatsappHref(`Hello ${siteConfig.name}, I have a question about my gold savings account.`, contact.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-[13px] font-semibold text-gold-bright"
        >
          <WhatsAppIcon aria-hidden className="h-4 w-4" /> Contact us
        </a>
      </div>
    </div>
  );
}
