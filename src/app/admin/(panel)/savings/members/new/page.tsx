import Link from "next/link";
import MemberForm from "@/components/admin/MemberForm";
import PageHeading from "@/components/admin/PageHeading";
import { getStore } from "@/lib/store";

export const metadata = { title: "Add member" };

export default async function NewMemberPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  const { savings } = await getStore();
  const enr = from ? savings.enrolments.find((e) => e.id === from) : undefined;

  return (
    <>
      <Link href="/admin/savings" className="text-[13px] text-ink/60 hover:text-maroon">
        ← Savings scheme
      </Link>
      <div className="mt-3">
        <PageHeading
          title="Add member"
          description={enr ? `From ${enr.name}'s request on the website.` : "Enrol a customer in a savings plan."}
        />
      </div>
      {savings.plans.length === 0 ? (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900">
          Create a plan first under <Link href="/admin/savings/plans" className="underline">Plans</Link>.
        </p>
      ) : (
        <MemberForm
          plans={savings.plans}
          prefill={enr ? { name: enr.name, phone: enr.phone, planId: enr.planId, monthlyAmount: enr.monthlyAmount, enrolmentId: enr.id } : {}}
        />
      )}
    </>
  );
}
