"use client";

import { useState } from "react";
import { savePlan } from "@/app/admin/savings-actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import type { PlanType, SchemePlan } from "@/lib/savings-calc";

export default function PlanForm({ plan }: { plan?: SchemePlan }) {
  const [type, setType] = useState<PlanType>(plan?.type ?? "amount");

  return (
    <AdminForm action={savePlan} submitLabel={plan ? "Save plan" : "Add plan"} className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      {plan && <input type="hidden" name="id" value={plan.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Plan name" className="sm:col-span-2">
          <input id="name" name="name" defaultValue={plan?.name} maxLength={60} className={inputCls} />
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="text-[13px] font-medium text-ink">Plan type</legend>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["amount", "Fixed amount + bonus", "e.g. pay 11 months, we add the 12th."],
                ["weight", "Gold weight", "Each payment converted to grams at that day's rate."],
              ] as const
            ).map(([v, l, h]) => (
              <label
                key={v}
                className={`cursor-pointer rounded-lg border px-3 py-2.5 ${type === v ? "border-maroon bg-ivory ring-1 ring-maroon" : "border-line hover:border-gold"}`}
              >
                <span className="flex items-center gap-2 text-[14px] font-medium text-ink">
                  <input
                    type="radio"
                    name="type"
                    value={v}
                    checked={type === v}
                    onChange={() => setType(v)}
                    className="h-4 w-4 accent-[#3d0d19]"
                  />
                  {l}
                </span>
                <span className="mt-0.5 block pl-6 text-[12px] text-ink/55">{h}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field name="months" label="Number of monthly instalments" hint="Maximum 11, so the jewellery is bought within 12 months of the first payment.">
          <input id="months" name="months" inputMode="numeric" defaultValue={plan?.months ?? 11} className={inputCls} />
        </Field>
        <Field name="minMonthly" label="Minimum monthly amount (₹)">
          <input id="minMonthly" name="minMonthly" inputMode="numeric" defaultValue={plan?.minMonthly ?? 1000} className={inputCls} />
        </Field>

        {type === "amount" ? (
          <Field name="bonusInstalments" label="Bonus instalments added by the shop" hint="1 = “11 + 1”. Given only when all instalments are paid.">
            <input id="bonusInstalments" name="bonusInstalments" inputMode="numeric" defaultValue={plan?.bonusInstalments ?? 1} className={inputCls} />
          </Field>
        ) : (
          <>
            <Field name="rateKarat" label="Convert payments using">
              <select id="rateKarat" name="rateKarat" defaultValue={plan?.rateKarat ?? "22K"} className={inputCls}>
                <option value="22K">22K rate</option>
                <option value="24K">24K rate</option>
              </select>
            </Field>
            <Field name="makingDiscountPercent" label="Making charge discount at redemption (%)" hint="0 for none.">
              <input
                id="makingDiscountPercent"
                name="makingDiscountPercent"
                inputMode="numeric"
                defaultValue={plan?.makingDiscountPercent ?? 0}
                className={inputCls}
              />
            </Field>
          </>
        )}

        <Field name="description" label="Description shown to customers" className="sm:col-span-2">
          <textarea id="description" name="description" rows={3} maxLength={400} defaultValue={plan?.description} className={inputCls} />
        </Field>

        <label className="flex items-center gap-2.5 text-[14px] text-ink">
          <input type="checkbox" name="active" defaultChecked={plan?.active ?? true} className="h-4 w-4 accent-[#3d0d19]" />
          Show on the DigiGold page (open for new members)
        </label>
      </div>
    </AdminForm>
  );
}
