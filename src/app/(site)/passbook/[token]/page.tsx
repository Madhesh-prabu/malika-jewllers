import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PassbookView from "@/components/PassbookView";
import { WhatsAppIcon } from "@/components/icons";
import { siteConfig, whatsappHref } from "@/config/site";
import { getStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "My savings passbook",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PassbookPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[\w-]{20,40}$/.test(token)) notFound();
  const { savings, contact } = await getStore();
  const member = savings.members.find((m) => m.passbookToken === token);
  if (!member) notFound();
  const plan = savings.plans.find((p) => p.id === member.planId);
  const hasLogin = Boolean(savings.customers[member.phone]);

  return (
    <div className="px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-[11px] font-medium tracking-[0.3em] text-wine-soft uppercase">Savings passbook</p>
        <h1 className="mt-2 mb-3 font-serif text-[32px] leading-tight text-maroon sm:text-[44px]">
          Vanakkam, {member.name.split(" ")[0]}
        </h1>

        <PassbookView member={member} plan={plan} />

        {hasLogin && (
          <p className="mt-4 text-[13px] text-ink/70">
            You can also{" "}
            <Link href="/account/login" className="font-medium text-maroon underline underline-offset-2">
              sign in to your account
            </Link>{" "}
            with your mobile number and PIN to see all your plans.
          </p>
        )}
        <p className="mt-3 text-[13px] leading-relaxed text-ink/60">
          This passbook is private — please don&apos;t share the link. If anything looks wrong, contact us with your
          receipts.
        </p>
        <a
          href={whatsappHref(`Hello ${siteConfig.name}, I have a question about my savings passbook (${member.name}).`, contact.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-[13px] font-semibold text-gold-bright"
        >
          <WhatsAppIcon aria-hidden className="h-4 w-4" /> Contact us
        </a>
      </div>
    </div>
  );
}
