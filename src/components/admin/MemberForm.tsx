import { saveMember } from "@/app/admin/savings-actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import { statusLabel, todayKey, type MemberStatus, type SchemeMember, type SchemePlan } from "@/lib/savings-calc";

type Prefill = { name?: string; phone?: string; planId?: string; monthlyAmount?: number; enrolmentId?: string };

export default function MemberForm({
  plans,
  member,
  prefill = {},
}: {
  plans: SchemePlan[];
  member?: SchemeMember;
  prefill?: Prefill;
}) {
  const phone = member?.phone ?? prefill.phone ?? "";
  return (
    <AdminForm action={saveMember} submitLabel={member ? "Save details" : "Add member"} className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      {member && <input type="hidden" name="id" value={member.id} />}
      {prefill.enrolmentId && <input type="hidden" name="enrolmentId" value={prefill.enrolmentId} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Customer name">
          <input id="name" name="name" defaultValue={member?.name ?? prefill.name} maxLength={60} className={inputCls} />
        </Field>
        <Field name="phone" label="Mobile number" hint="10 digits; used for WhatsApp.">
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={phone.startsWith("91") && phone.length === 12 ? phone.slice(2) : phone}
            className={inputCls}
          />
        </Field>
        <Field name="planId" label="Plan">
          <select id="planId" name="planId" defaultValue={member?.planId ?? prefill.planId ?? plans[0]?.id} className={inputCls}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {!p.active ? " (hidden)" : ""}
              </option>
            ))}
          </select>
        </Field>
        <Field name="monthlyAmount" label="Monthly amount (₹)">
          <input
            id="monthlyAmount"
            name="monthlyAmount"
            inputMode="numeric"
            defaultValue={member?.monthlyAmount ?? prefill.monthlyAmount ?? ""}
            className={inputCls}
          />
        </Field>
        <Field name="startDate" label="First instalment date" hint="Later instalments fall due on the same date each month.">
          <input id="startDate" name="startDate" type="date" defaultValue={member?.startDate ?? todayKey()} className={inputCls} />
        </Field>
        <Field name="status" label="Status">
          <select id="status" name="status" defaultValue={member?.status ?? "active"} className={inputCls}>
            {(Object.keys(statusLabel) as MemberStatus[]).map((s) => (
              <option key={s} value={s}>
                {statusLabel[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field
          name="pan"
          label="PAN (optional)"
          hint="Collect it where the law requires — e.g. large or cash payments. Never shown on the passbook."
        >
          <input id="pan" name="pan" defaultValue={member?.pan} maxLength={10} autoComplete="off" className={`${inputCls} uppercase`} />
        </Field>
        <Field name="notes" label="Notes (only visible to staff)" className="sm:col-span-2">
          <textarea id="notes" name="notes" rows={2} maxLength={500} defaultValue={member?.notes} className={inputCls} />
        </Field>
      </div>
    </AdminForm>
  );
}
