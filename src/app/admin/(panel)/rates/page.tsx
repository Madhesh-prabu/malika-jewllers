import { saveRates } from "@/app/admin/actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import PageHeading from "@/components/admin/PageHeading";
import SilverInputs from "@/components/admin/SilverInputs";
import { formatPrice } from "@/config/site";
import { formatUpdated } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata = { title: "Daily rates" };

function Change({ now, before }: { now: number; before?: number }) {
  if (before === undefined || before === now) return <span className="text-ink/40">—</span>;
  const up = now > before;
  return (
    <span className={up ? "text-green-700" : "text-red-700"}>
      {up ? "▲" : "▼"} {formatPrice(Math.abs(Math.round((now - before) * 100) / 100))}
    </span>
  );
}

export default async function RatesPage() {
  const { rates, rateHistory } = await getStore();

  return (
    <>
      <PageHeading
        title="Daily rates"
        description="Enter today's gold and silver rates. They appear on the website straight away — in the top ticker, the rate cards and the DigiGold page."
      />

      <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <AdminForm action={saveRates} submitLabel="Update rates on website">
          <h2 className="text-[15px] font-semibold text-ink">Gold (₹ per gram)</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {rates.gold.map((g) => (
              <Field key={g.karat} name={`gold_${g.karat}`} label={`${g.karat} gold`}>
                <input type="hidden" name="karat" value={g.karat} />
                <input
                  id={`gold_${g.karat}`}
                  name={`gold_${g.karat}`}
                  inputMode="decimal"
                  defaultValue={g.price}
                  className={inputCls}
                />
              </Field>
            ))}
          </div>

          <h2 className="mt-8 text-[15px] font-semibold text-ink">Silver</h2>
          <div className="mt-4">
            <SilverInputs perGram={rates.silverPerGram} perKg={rates.silverPerKg} />
          </div>

          <Field
            name="note"
            label="Caption under the rates"
            hint='Shown beside the rates, e.g. "Indicative rates" or "Rates inclusive of GST".'
            className="mt-8 max-w-md"
          >
            <input id="note" name="note" defaultValue={rates.note} maxLength={80} className={inputCls} />
          </Field>
        </AdminForm>
        <p className="mt-4 text-[12.5px] text-ink/55">
          {rates.updatedAt ? `Last updated ${formatUpdated(rates.updatedAt)}.` : "Currently showing demo rates."}
        </p>
      </section>

      <section className="mt-8 rounded-2xl border border-line bg-white p-6 sm:p-8" aria-labelledby="hist">
        <h2 id="hist" className="text-[15px] font-semibold text-ink">
          Rate history
        </h2>
        {rateHistory.length === 0 ? (
          <p className="mt-3 text-[14px] text-ink/60">No updates yet. Each update you save is listed here.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
              <thead className="text-[12px] tracking-wide text-ink/55 uppercase">
                <tr className="border-b border-line">
                  <th className="py-2 pr-4 font-medium">Updated</th>
                  {rateHistory[0].gold.map((g) => (
                    <th key={g.karat} className="py-2 pr-4 font-medium">
                      {g.karat}
                    </th>
                  ))}
                  <th className="py-2 pr-4 font-medium">Silver /g</th>
                  <th className="py-2 pr-4 font-medium">Silver /kg</th>
                  <th className="py-2 font-medium">22K change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rateHistory.map((h, i) => {
                  const prev = rateHistory[i + 1];
                  const g22 = h.gold.find((g) => g.karat === "22K")?.price;
                  const p22 = prev?.gold.find((g) => g.karat === "22K")?.price;
                  return (
                    <tr key={h.at}>
                      <td className="py-2.5 pr-4 text-ink/65">{formatUpdated(h.at)}</td>
                      {h.gold.map((g) => (
                        <td key={g.karat} className="py-2.5 pr-4">
                          {formatPrice(g.price)}
                        </td>
                      ))}
                      <td className="py-2.5 pr-4">{formatPrice(h.silverPerGram)}</td>
                      <td className="py-2.5 pr-4">{formatPrice(h.silverPerKg)}</td>
                      <td className="py-2.5">{g22 !== undefined ? <Change now={g22} before={p22} /> : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
