import { saveContact } from "@/app/admin/actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import PageHeading from "@/components/admin/PageHeading";
import { getStore } from "@/lib/store";

export const metadata = { title: "Contact & showroom" };

export default async function SettingsPage() {
  const { contact } = await getStore();

  return (
    <>
      <PageHeading
        title="Contact & showroom"
        description="Used across the website: WhatsApp buttons, the footer, the About page and product enquiries."
      />

      <AdminForm action={saveContact} submitLabel="Save contact details" className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="phoneDisplay" label="Phone (as shown)" hint="e.g. +91 98656 83344">
            <input id="phoneDisplay" name="phoneDisplay" defaultValue={contact.phoneDisplay} className={inputCls} />
          </Field>
          <Field name="whatsappNumber" label="WhatsApp number" hint="Digits with country code, no + or spaces: 919865683344">
            <input id="whatsappNumber" name="whatsappNumber" inputMode="numeric" defaultValue={contact.whatsappNumber} className={inputCls} />
          </Field>
          <Field name="whatsappMessage" label="Default WhatsApp message" className="sm:col-span-2">
            <input id="whatsappMessage" name="whatsappMessage" defaultValue={contact.whatsappMessage} maxLength={200} className={inputCls} />
          </Field>
          <Field name="instagramHandle" label="Instagram handle">
            <input id="instagramHandle" name="instagramHandle" defaultValue={contact.instagramHandle} className={inputCls} />
          </Field>
          <Field name="instagramUrl" label="Instagram link">
            <input id="instagramUrl" name="instagramUrl" type="url" defaultValue={contact.instagramUrl} className={inputCls} />
          </Field>
          <Field name="address" label="Showroom address" className="sm:col-span-2">
            <textarea id="address" name="address" rows={2} maxLength={200} defaultValue={contact.address} className={inputCls} />
          </Field>
          <Field name="hours" label="Opening hours" hint="e.g. Mon–Sat 9:30 am – 8:30 pm, Sunday 10 am – 2 pm" className="sm:col-span-2">
            <input id="hours" name="hours" defaultValue={contact.hours} maxLength={120} className={inputCls} />
          </Field>
        </div>
      </AdminForm>
    </>
  );
}
