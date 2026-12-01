import type { Metadata } from "next";
import Link from "next/link";
import SchemeTerms from "@/components/SchemeTerms";
import { formatPrice, siteConfig } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata: Metadata = {
  title: "Gold Savings Scheme — Terms",
  description: `Terms of the Gold Savings Scheme at ${siteConfig.name}, ${siteConfig.location}.`,
};

export default async function SchemeTermsPage() {
  const { savings, contact } = await getStore();
  const plans = savings.plans.filter((p) => p.active);

  return (
    <div className="px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
      <article className="mx-auto max-w-3xl">
        <Link href="/gold-savings" className="text-[11px] tracking-[0.2em] text-ink/60 uppercase hover:text-maroon">
          ← Gold Savings Scheme
        </Link>
        <h1 className="mt-6 font-serif text-[34px] leading-tight text-maroon sm:text-[46px]">Scheme Terms</h1>
        {savings.terms.updatedAt && (
          <p className="mt-2 text-[13px] text-ink/55">Last updated {formatUpdated(savings.terms.updatedAt)}</p>
        )}

        {plans.length > 0 && (
          <section aria-labelledby="plans-h" className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
            <h2 id="plans-h" className="sr-only">
              Current plans
            </h2>
            <table className="w-full text-left text-[14px]">
              <thead className="bg-ivory text-[11.5px] tracking-wide text-ink/55 uppercase">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Plan</th>
                  <th className="px-4 py-2.5 font-medium">Instalments</th>
                  <th className="px-4 py-2.5 font-medium">Minimum</th>
                  <th className="px-4 py-2.5 font-medium">Benefit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {plans.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-medium text-ink">{p.name}</td>
                    <td className="px-4 py-2.5">{p.months} monthly</td>
                    <td className="px-4 py-2.5">{formatPrice(p.minMonthly)}/month</td>
                    <td className="px-4 py-2.5 text-ink/75">
                      {p.type === "amount"
                        ? p.bonusInstalments > 0
                          ? `${p.bonusInstalments} instalment${p.bonusInstalments > 1 ? "s" : ""} as a jewellery discount`
                          : "—"
                        : `Saved as ${p.rateKarat} gold weight${p.makingDiscountPercent ? `; ${p.makingDiscountPercent}% off making charges` : ""}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <div className="mt-10">
          <SchemeTerms text={savings.terms.text} />
        </div>

        <p className="mt-10 rounded-2xl bg-white/70 p-5 text-[14px] text-ink/75">
          {siteConfig.name}, {contact.address} · {contact.phoneDisplay}
        </p>
      </article>
    </div>
  );
}
