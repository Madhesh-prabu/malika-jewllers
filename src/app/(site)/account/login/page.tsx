import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/CustomerForms";
import { WhatsAppIcon } from "@/components/icons";
import { siteConfig, whatsappHref } from "@/config/site";
import { currentCustomer, customerLoginAvailable } from "@/lib/customer-auth";
import { getContact } from "@/lib/store";

export const metadata: Metadata = {
  title: "Customer login",
  robots: { index: false, follow: true },
};

export default async function CustomerLoginPage() {
  if (await currentCustomer()) redirect("/account");
  const contact = await getContact();

  return (
    <div className="px-4 pt-10 pb-20 sm:pt-14">
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-white p-7 shadow-[0_24px_50px_-30px_rgba(61,13,25,0.5)] sm:p-9">
        <p className="text-center text-[11px] font-medium tracking-[0.3em] text-wine-soft uppercase">My account</p>
        <h1 className="mt-2 text-center font-serif text-[30px] text-maroon">Customer login</h1>
        <p className="mt-2 text-center text-[14px] text-ink/65">
          See your Gold Savings Scheme payments, gold saved and due dates.
        </p>

        <div className="mt-7">
          {customerLoginAvailable() ? (
            <LoginForm />
          ) : (
            <p className="rounded-lg bg-amber-50 p-4 text-[14px] text-amber-900">Customer login is coming soon.</p>
          )}
        </div>

        <div className="mt-6 space-y-2 border-t border-line pt-5 text-[13.5px] text-ink/70">
          <p>Your PIN comes in the welcome message we send on WhatsApp when you join. That message also has a link that opens your savings directly — no PIN needed.</p>
          <p>
            Forgot your PIN or don&apos;t have one?{" "}
            <a
              href={whatsappHref(`Hello ${siteConfig.name}, I need my customer login PIN for the gold savings scheme.`, contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-maroon underline underline-offset-2"
            >
              <WhatsAppIcon aria-hidden className="h-3.5 w-3.5" /> Ask us on WhatsApp
            </a>
          </p>
          <p>
            Not a member yet?{" "}
            <Link href="/gold-savings" className="font-medium text-maroon underline underline-offset-2">
              See our savings plans
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
