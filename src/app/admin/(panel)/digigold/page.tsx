import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { saveDigiGold } from "@/app/admin/actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import PageHeading from "@/components/admin/PageHeading";
import { getStore } from "@/lib/store";

export const metadata = { title: "DigiGold provider" };

export default async function DigiGoldAdminPage() {
  const { digiGold } = await getStore();

  return (
    <>
      <PageHeading
        title="DigiGold provider"
        description="Only if you sign up with a licensed digital gold provider. When switched on, the Gold Savings Scheme page also shows a button to buy digital gold through them."
        action={
          <Link href="/gold-savings" target="_blank" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-maroon hover:underline">
            View page <ExternalLink aria-hidden className="h-4 w-4" />
          </Link>
        }
      />

      <AdminForm action={saveDigiGold} submitLabel="Save DigiGold settings" className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <label className="flex items-start gap-3 rounded-xl border border-line bg-ivory p-4">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={digiGold.enabled}
            className="mt-0.5 h-5 w-5 accent-[#3d0d19]"
          />
          <span>
            <span className="block text-[15px] font-semibold text-ink">Online DigiGold is live</span>
            <span className="mt-0.5 block text-[13px] text-ink/65">
              On: the page shows a “Continue to DigiGold” button that opens your provider. Off: visitors are invited to
              enquire on WhatsApp instead.
            </span>
          </span>
        </label>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field name="providerName" label="Provider name" hint="Shown on the button, e.g. the DigiGold platform you use.">
            <input id="providerName" name="providerName" defaultValue={digiGold.providerName} maxLength={60} className={inputCls} />
          </Field>
          <Field name="providerUrl" label="Provider link" hint="Full link starting with https://">
            <input
              id="providerUrl"
              name="providerUrl"
              type="url"
              defaultValue={digiGold.providerUrl}
              placeholder="https://"
              className={inputCls}
            />
          </Field>
          <Field name="minAmount" label="Minimum purchase (₹)" hint="Shown as “Start from ₹…”. Leave empty to hide.">
            <input
              id="minAmount"
              name="minAmount"
              inputMode="numeric"
              defaultValue={digiGold.minAmount || ""}
              className={inputCls}
            />
          </Field>
          <Field name="note" label="Note for visitors" hint="Optional, e.g. a scheme or offer. Keep it factual." className="sm:col-span-2">
            <textarea id="note" name="note" rows={3} maxLength={300} defaultValue={digiGold.note} className={inputCls} />
          </Field>
        </div>
      </AdminForm>
    </>
  );
}
