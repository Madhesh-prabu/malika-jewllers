import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeading from "@/components/admin/PageHeading";
import PlanForm from "@/components/admin/PlanForm";
import { getStore } from "@/lib/store";

export const metadata = { title: "Savings plan" };

export default async function PlanEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { savings } = await getStore();
  const plan = id === "new" ? undefined : savings.plans.find((p) => p.id === id);
  if (id !== "new" && !plan) notFound();

  return (
    <>
      <Link href="/admin/savings/plans" className="text-[13px] text-ink/60 hover:text-maroon">
        ← All plans
      </Link>
      <div className="mt-3">
        <PageHeading title={plan ? `Edit ${plan.name}` : "Add plan"} />
      </div>
      {plan && savings.members.some((m) => m.planId === plan.id) && (
        <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-[13.5px] text-amber-900">
          This plan has members. Changes apply to their passbooks too — avoid changing the months or bonus for people
          who have already joined.
        </p>
      )}
      <PlanForm plan={plan} />
    </>
  );
}
