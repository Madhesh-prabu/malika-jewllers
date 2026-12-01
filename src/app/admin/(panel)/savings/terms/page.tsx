import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { saveTerms } from "@/app/admin/savings-actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import PageHeading from "@/components/admin/PageHeading";
import SavingsTabs from "@/components/admin/SavingsTabs";
import { formatUpdated } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata = { title: "Scheme Terms" };

export default async function TermsAdminPage() {
  const { savings } = await getStore();

  return (
    <>
      <PageHeading
        title="Savings scheme"
        description="The Scheme Terms customers must accept before enrolling."
        action={
          <Link href="/gold-savings/terms" target="_blank" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-maroon hover:underline">
            View terms page <ExternalLink aria-hidden className="h-4 w-4" />
          </Link>
        }
      />
      <SavingsTabs active="terms" />

      <p className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-[13.5px] leading-relaxed text-amber-900">
        {savings.terms.updatedAt
          ? `Last saved ${formatUpdated(savings.terms.updatedAt)}.`
          : "This is a starter draft written to keep the scheme within the usual rules (jewellery only, within 12 months, bonus as a discount, no interest)."}{" "}
        Have your CA or lawyer review these terms before taking payments, and give members a printed copy.
      </p>

      <AdminForm key={savings.terms.updatedAt} action={saveTerms} submitLabel="Save terms" className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <Field
          name="text"
          label="Terms"
          hint='Start a line with "## " for a heading and "- " for a bullet point. Leave a blank line between sections.'
        >
          <textarea
            id="text"
            name="text"
            rows={28}
            defaultValue={savings.terms.text}
            className={`${inputCls} font-mono text-[13px] leading-relaxed`}
          />
        </Field>
      </AdminForm>
    </>
  );
}
