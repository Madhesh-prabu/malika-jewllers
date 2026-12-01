import Link from "next/link";
import { CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { deletePlan } from "@/app/admin/savings-actions";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import PageHeading from "@/components/admin/PageHeading";
import SavingsTabs from "@/components/admin/SavingsTabs";
import { formatPrice } from "@/config/site";
import { getStore } from "@/lib/store";

export const metadata = { title: "Savings plans" };

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const { savings } = await getStore();

  return (
    <>
      <PageHeading
        title="Savings scheme"
        description="Set the terms of each plan. Active plans are shown on the DigiGold page."
        action={
          <Link
            href="/admin/savings/plans/new"
            className="inline-flex items-center gap-2 rounded-lg bg-maroon px-5 py-3 text-[14px] font-semibold text-gold-bright hover:bg-wine-soft"
          >
            <Plus aria-hidden className="h-4 w-4" /> Add plan
          </Link>
        }
      />
      <SavingsTabs active="plans" />

      {saved && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
          <CheckCircle2 aria-hidden className="h-4 w-4" /> Plan saved.
        </p>
      )}

      <p className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13.5px] text-amber-900">
        The starter plans are examples. Set your own terms here, and have your scheme terms checked by your CA before
        taking payments.
      </p>

      <ul className="space-y-4">
        {savings.plans.map((p) => {
          const memberCount = savings.members.filter((m) => m.planId === p.id).length;
          return (
            <li key={p.id} className="flex flex-wrap items-start gap-4 rounded-2xl border border-line bg-white p-5">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-[20px] text-maroon">{p.name}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${p.active ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                    {p.active ? "On website" : "Hidden"}
                  </span>
                </p>
                <p className="mt-1 text-[13.5px] text-ink/65">
                  {p.type === "amount"
                    ? `${p.months} + ${p.bonusInstalments} instalments`
                    : `Gold weight (${p.rateKarat}) · ${p.months} months${p.makingDiscountPercent ? ` · ${p.makingDiscountPercent}% off making` : ""}`}{" "}
                  · from {formatPrice(p.minMonthly)}/month · {memberCount} member{memberCount === 1 ? "" : "s"}
                </p>
                <p className="mt-1.5 text-[13.5px] text-ink/75">{p.description}</p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/admin/savings/plans/${p.id}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink/70 hover:border-maroon hover:text-maroon"
                  aria-label={`Edit ${p.name}`}
                >
                  <Pencil aria-hidden className="h-4 w-4" />
                </Link>
                {memberCount === 0 && (
                  <form action={deletePlan}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmSubmit
                      message={`Delete the plan “${p.name}”?`}
                      ariaLabel={`Delete ${p.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink/70 hover:border-red-600 hover:text-red-700"
                    >
                      <Trash2 aria-hidden className="h-4 w-4" />
                    </ConfirmSubmit>
                  </form>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[12.5px] text-ink/55">Plans with members can&apos;t be deleted — untick “Show on the DigiGold page” to close them to new members.</p>
    </>
  );
}
