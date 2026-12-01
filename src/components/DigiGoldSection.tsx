import Link from "next/link";
import { BookOpen, ExternalLink, Gem, HandCoins, Receipt, Store } from "lucide-react";
import GoldCalculator from "@/components/digigold/GoldCalculator";
import SchemesClient from "@/components/digigold/SchemesClient";
import { WhatsAppIcon } from "@/components/icons";
import { formatPrice, siteConfig, whatsappHref } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import type { SchemePlan } from "@/lib/savings-calc";
import type { Contact, DigiGold, Rates } from "@/lib/store";

const redeemSteps = [
  {
    Icon: HandCoins,
    title: "Pay every month",
    text: "Pay your instalment at the showroom by cash, UPI or card. You get a receipt every time.",
  },
  {
    Icon: BookOpen,
    title: "Track it online",
    text: "Your private passbook link shows every payment and, on gold-weight plans, the grams saved.",
  },
  {
    Icon: Store,
    title: "Visit the showroom",
    text: "When your plan is complete, bring your passbook or receipts and choose any jewellery you like.",
  },
  {
    Icon: Gem,
    title: "Take home your jewellery",
    text: "Your savings (and any bonus) are used for the purchase. Pay the difference if the piece costs more.",
  },
];

const faqs: { q: string; a: string }[] = [
  {
    q: "What is the Gold Savings Scheme?",
    a: "It is our jewellery savings plan. You save a fixed amount every month at our showroom and, at the end, use your savings to buy jewellery from us. You can follow every payment in an online passbook.",
  },
  {
    q: "Is this the same as digital gold apps?",
    a: "No. Digital gold apps buy gold for you through a vault company that you can sell back online. Our scheme is a jewellery purchase plan with our shop — your savings are redeemed as jewellery at our showroom, not paid out as cash or delivered as coins.",
  },
  {
    q: "Is my money a deposit or an investment?",
    a: "No. Your payments are an advance towards buying jewellery from us. They do not earn interest, and the bonus on the 11 + 1 plan is a discount on your jewellery, not cash. Please buy your jewellery within 12 months of your first payment.",
  },
  {
    q: "Is it regulated?",
    a: "Jewellers' savings schemes and digital gold products are not regulated by SEBI or the RBI. Our scheme is run by our shop under our published Scheme Terms. Please read the terms, keep your receipts, and ask us anything before you join.",
  },
  {
    q: "How is my gold calculated on the Gold Weight Plan?",
    a: "Each payment is divided by our published gold rate for that day (shown at the top of this website). The grams are added to your passbook, so later price changes do not reduce the gold you have already saved.",
  },
  {
    q: "What if I miss a month?",
    a: "Please pay as soon as you can — the bonus on the 11 + 1 plan is added only when all instalments are paid. Talk to us if you need to change the date or amount.",
  },
  {
    q: "Can I get cash back instead of jewellery?",
    a: "The scheme is for buying jewellery. If you close early you can use what you have paid to buy jewellery, without the bonus. Any cash refund is limited to the amount you paid — see the Scheme Terms.",
  },
  {
    q: "How do I join?",
    a: "Send the form on this page or message us on WhatsApp. Our team will contact you to complete enrolment at the showroom with a photo ID.",
  },
];

export default function DigiGoldSection({
  digiGold,
  contact,
  rates,
  plans,
}: {
  digiGold: DigiGold;
  contact: Contact;
  rates: Rates;
  plans: SchemePlan[];
}) {
  const r = Object.fromEntries(rates.gold.map((g) => [g.karat, g.price])) as Partial<Record<"22K" | "24K", number>>;
  const providerUrl = digiGold.enabled ? digiGold.providerUrl : "";

  return (
    <div className="px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        {/* Intro */}
        <header className="text-center">
          <Link href="/" className="text-[11px] tracking-[0.2em] text-ink/60 uppercase hover:text-maroon">
            ← Home
          </Link>
          <p className="mt-6 text-[11px] font-medium tracking-[0.3em] text-wine-soft uppercase">Gold Savings Scheme</p>
          <h1 className="fade-up mt-3 font-serif text-[36px] leading-tight text-maroon sm:text-[56px]">
            Save in gold, <em className="text-wine-soft">a little</em> every month.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink/70">
            Join our gold savings scheme, watch your savings grow in your online passbook, and turn them into jewellery
            at our {siteConfig.location} showroom.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {(["24K", "22K"] as const).map(
              (k) =>
                r[k] && (
                  <p key={k} className="rounded-full border border-gold bg-maroon px-5 py-2 text-[13px] text-ivory">
                    {k} gold today: <span className="font-semibold text-gold-bright">{formatPrice(r[k]!)}/g</span>
                  </p>
                ),
            )}
          </div>
          {rates.updatedAt && (
            <p className="mt-2 text-[12px] text-ink/50">Rates updated {formatUpdated(rates.updatedAt)}</p>
          )}

          <nav aria-label="On this page" className="mt-8 flex flex-wrap justify-center gap-2 text-[13px]">
            {[
              ["#calculator", "Gold calculator"],
              ["#plans", "Savings plans"],
              ["#redeem", "How it works"],
              ["#join", "Join"],
              ["#faq", "FAQ"],
              ["/gold-savings/terms", "Scheme Terms"],
            ].map(([h, l]) => (
              <a key={h} href={h} className="rounded-full border border-line bg-white/70 px-4 py-1.5 text-ink hover:border-maroon hover:text-maroon">
                {l}
              </a>
            ))}
          </nav>
        </header>

        {/* Calculator */}
        <section id="calculator" aria-labelledby="calc-h" className="mt-14 scroll-mt-6">
          <h2 id="calc-h" className="mb-5 text-center font-serif text-[28px] text-maroon sm:text-[36px]">
            How much gold is that?
          </h2>
          <GoldCalculator rates={r} />
        </section>

        {/* Plans + join */}
        <div className="mt-20">
          {plans.length > 0 ? (
            <SchemesClient plans={plans} rates={r} whatsappNumber={contact.whatsappNumber} />
          ) : (
            <p className="text-center text-[15px] text-ink/70">New savings plans are coming soon — please ask us on WhatsApp.</p>
          )}
        </div>

        {/* Redeem */}
        <section id="redeem" aria-labelledby="redeem-h" className="mt-20 scroll-mt-6">
          <h2 id="redeem-h" className="text-center font-serif text-[28px] text-maroon sm:text-[36px]">
            From savings to jewellery
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {redeemSteps.map(({ Icon, title, text }, i) => (
              <li key={title} className="rounded-2xl border border-line bg-white/80 p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff0b5,#f2c24e_45%,#b8862b)] text-maroon">
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <p className="mt-3 text-[11px] tracking-[0.2em] text-gold uppercase">Step {i + 1}</p>
                <h3 className="mt-1 font-serif text-[19px] text-maroon">{title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/70">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mx-auto mt-6 flex max-w-xl items-start justify-center gap-2 text-center text-[13px] text-ink/60">
            <Receipt aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Already a member?{" "}
              <Link href="/account/login" className="font-medium text-maroon underline underline-offset-2">
                Sign in to your account
              </Link>{" "}
              with your mobile number and PIN, or open the passbook link we sent you on WhatsApp.
            </span>
          </p>
        </section>

        {providerUrl && (
          <section className="mt-16 rounded-3xl border border-gold/60 bg-white p-6 text-center sm:p-8">
            <h2 className="font-serif text-[24px] text-maroon">Prefer digital gold online?</h2>
            <p className="mx-auto mt-2 max-w-md text-[14px] text-ink/70">
              Buy and sell digital gold through {digiGold.providerName || "our partner"}.
              {digiGold.minAmount > 0 && ` Start from ${formatPrice(digiGold.minAmount)}.`}
            </p>
            {digiGold.note && <p className="mx-auto mt-2 max-w-md text-[13px] text-ink/60">{digiGold.note}</p>}
            <a
              href={providerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-3 text-[12px] font-semibold tracking-[0.18em] text-gold-bright uppercase"
            >
              Continue to {digiGold.providerName || "DigiGold"} <ExternalLink aria-hidden className="h-4 w-4" />
            </a>
          </section>
        )}

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-h" className="mx-auto mt-20 max-w-3xl scroll-mt-6">
          <h2 id="faq-h" className="text-center font-serif text-[28px] text-maroon sm:text-[36px]">
            Questions &amp; answers
          </h2>
          <div className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="text-[20px] leading-none text-gold transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-[14px] leading-relaxed text-ink/70">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-center text-[14px] text-ink/70">
            Full details are in our{" "}
            <Link href="/gold-savings/terms" className="font-medium text-maroon underline underline-offset-2">
              Scheme Terms
            </Link>
            .
          </p>
          <p className="mt-3 text-center">
            <a
              href={whatsappHref(`Hello ${siteConfig.name}, I have a question about the gold savings scheme.`, contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14px] font-medium text-maroon hover:underline"
            >
              <WhatsAppIcon aria-hidden className="h-4 w-4" /> Ask us on WhatsApp
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
