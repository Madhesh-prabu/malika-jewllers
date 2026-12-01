"use client";

import { useEffect, useState } from "react";
import { savePiece } from "@/app/admin/actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import {
  availabilityLabel,
  categories,
  purityLabel,
  type Metal,
  type PriceMode,
  type Purity,
} from "@/config/catalogue";
import { formatPrice } from "@/config/site";
import { DEFAULT_MAKING, GST_PERCENT, priceOf } from "@/lib/pricing";
import type { Rates, StoredPiece } from "@/lib/store";

const priceModes: { value: PriceMode; label: string; hint: string }[] = [
  { value: "live", label: "Today's rate", hint: "Weight × today's rate + making + GST. Updates daily." },
  { value: "fixed", label: "Fixed price", hint: "A set price you enter." },
  { value: "enquiry", label: "On enquiry", hint: "Shows “Price on enquiry”." },
];

const goldPurities: Purity[] = ["22K", "24K", "18K"];
const silverPurities: Purity[] = ["925", "999"];

const arts = [
  ["necklace", "Necklace"],
  ["bangles", "Bangles"],
  ["jimikki", "Jimikki / earrings"],
  ["ring", "Ring"],
  ["chain", "Chain"],
  ["pendant", "Pendant"],
  ["stud", "Studs"],
  ["anklet", "Anklet / kolusu"],
  ["mogappu", "Mogappu"],
] as const;

export default function ProductForm({ piece, rates }: { piece?: StoredPiece; rates: Rates }) {
  const [metal, setMetal] = useState<Metal>(piece?.metal ?? "Gold");
  const [purity, setPurity] = useState<Purity>(piece?.purity ?? "22K");
  const [weight, setWeight] = useState(piece?.weight !== undefined ? String(piece.weight) : "");
  const [priceMode, setPriceMode] = useState<PriceMode>(piece?.priceMode ?? "live");
  const [price, setPrice] = useState(piece?.price !== undefined ? String(piece.price) : "");
  const [making, setMaking] = useState(String(piece?.makingPercent ?? DEFAULT_MAKING[piece?.metal ?? "Gold"]));

  const num = (v: string) => {
    const n = Number(v.replace(/[₹,%\s]/g, ""));
    return v.trim() && Number.isFinite(n) ? n : undefined;
  };
  const calc = priceOf(
    { metal, purity, weight: num(weight), priceMode, price: num(price), makingPercent: num(making) },
    rates,
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const purities = metal === "Gold" ? goldPurities : silverPurities;

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const currentImage = removeImage ? null : (preview ?? (piece?.image || null));

  return (
    <AdminForm
      action={savePiece}
      submitLabel={piece ? "Save changes" : "Add product"}
      encType="multipart/form-data"
      className="rounded-2xl border border-line bg-white p-6 sm:p-8"
    >
      {piece && <input type="hidden" name="id" value={piece.id} />}

      <div className="grid gap-8 lg:grid-cols-[1fr_240px]">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="name" label="Product name" className="sm:col-span-2">
            <input id="name" name="name" defaultValue={piece?.name} required maxLength={80} className={inputCls} />
          </Field>
          <Field name="code" label="Product code" hint="Unique, e.g. N101">
            <input id="code" name="code" defaultValue={piece?.code} required maxLength={30} className={`${inputCls} uppercase`} />
          </Field>
          <Field name="category" label="Category">
            <select id="category" name="category" defaultValue={piece?.category ?? ""} required className={inputCls}>
              <option value="" disabled>
                Choose…
              </option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field name="metal" label="Metal">
            <select
              id="metal"
              name="metal"
              value={metal}
              onChange={(e) => {
                const m = e.target.value as Metal;
                if (making === String(DEFAULT_MAKING[metal])) setMaking(String(DEFAULT_MAKING[m]));
                setMetal(m);
                setPurity(m === "Gold" ? "22K" : "925");
              }}
              className={inputCls}
            >
              <option>Gold</option>
              <option>Silver</option>
            </select>
          </Field>
          <Field name="purity" label="Purity">
            <select
              id="purity"
              name="purity"
              value={purity}
              onChange={(e) => setPurity(e.target.value as Purity)}
              className={inputCls}
            >
              {purities.map((p) => (
                <option key={p} value={p}>
                  {purityLabel(p)}
                </option>
              ))}
            </select>
          </Field>
          <Field
            name="weight"
            label="Gross weight (grams)"
            hint={priceMode === "live" ? "Needed for today's-rate pricing." : "Leave empty if it varies."}
          >
            <input
              id="weight"
              name="weight"
              inputMode="decimal"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field name="availability" label="Availability">
            <select id="availability" name="availability" defaultValue={piece?.availability ?? "showroom"} className={inputCls}>
              <option value="showroom">{availabilityLabel.showroom}</option>
              <option value="order">{availabilityLabel.order}</option>
            </select>
          </Field>
          {/* Price */}
          <fieldset className="rounded-xl border border-gold/50 bg-ivory/60 p-4 sm:col-span-2">
            <legend className="px-1 text-[13px] font-semibold text-ink">Price</legend>
            <div role="radiogroup" aria-label="How the price is shown" className="grid gap-2 sm:grid-cols-3">
              {priceModes.map((m) => (
                <label
                  key={m.value}
                  className={`cursor-pointer rounded-lg border px-3 py-2.5 transition-colors ${
                    priceMode === m.value ? "border-maroon bg-white ring-1 ring-maroon" : "border-line bg-white/60 hover:border-gold"
                  }`}
                >
                  <span className="flex items-center gap-2 text-[14px] font-medium text-ink">
                    <input
                      type="radio"
                      name="priceMode"
                      value={m.value}
                      checked={priceMode === m.value}
                      onChange={() => setPriceMode(m.value)}
                      className="h-4 w-4 accent-[#3d0d19]"
                    />
                    {m.label}
                  </span>
                  <span className="mt-0.5 block pl-6 text-[12px] text-ink/55">{m.hint}</span>
                </label>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {priceMode === "fixed" && (
                <Field name="price" label="Selling price (₹, incl. GST)">
                  <input
                    id="price"
                    name="price"
                    inputMode="decimal"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className={inputCls}
                  />
                </Field>
              )}
              {priceMode === "live" && (
                <Field name="makingPercent" label="Making charges (%)" hint="Percentage of the metal value.">
                  <input
                    id="makingPercent"
                    name="makingPercent"
                    inputMode="decimal"
                    value={making}
                    onChange={(e) => setMaking(e.target.value)}
                    className={inputCls}
                  />
                </Field>
              )}
              {priceMode !== "live" && <input type="hidden" name="makingPercent" value={making} />}
              {priceMode !== "fixed" && <input type="hidden" name="price" value="" />}

              {priceMode !== "enquiry" && (
                <div aria-live="polite" className="rounded-lg bg-white px-4 py-3 text-[13px]">
                  <p className="text-ink/60">Price shown on the website</p>
                  {calc.mode === "enquiry" ? (
                    <p className="mt-1 text-amber-800">
                      {priceMode === "live" ? "Enter the weight to calculate the price." : "Enter a price."}
                    </p>
                  ) : (
                    <>
                      <p className="mt-0.5 font-serif text-[24px] leading-tight text-maroon tabular-nums">
                        {formatPrice(calc.total)}
                      </p>
                      {calc.mode === "live" && (
                        <p className="mt-1 text-[11.5px] leading-relaxed text-ink/55 tabular-nums">
                          {calc.weight} g × {formatPrice(calc.ratePerGram)} = {formatPrice(calc.metalValue)} + making{" "}
                          {formatPrice(calc.making)} + GST {GST_PERCENT}% {formatPrice(calc.gst)}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </fieldset>

          <Field name="description" label="Description" className="sm:col-span-2">
            <textarea
              id="description"
              name="description"
              rows={4}
              maxLength={600}
              defaultValue={piece?.description}
              className={inputCls}
            />
          </Field>
          <Field name="art" label="Illustration (shown when there is no photo)">
            <select id="art" name="art" defaultValue={piece?.art ?? "necklace"} className={inputCls}>
              {arts.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <fieldset className="space-y-2.5 sm:pt-6">
            <legend className="sr-only">Visibility</legend>
            <label className="flex items-center gap-2.5 text-[14px] text-ink">
              <input type="checkbox" name="published" defaultChecked={piece?.published ?? true} className="h-4 w-4 accent-[#3d0d19]" />
              Show on website
            </label>
            <label className="flex items-center gap-2.5 text-[14px] text-ink">
              <input type="checkbox" name="sample" defaultChecked={piece?.sample ?? false} className="h-4 w-4 accent-[#3d0d19]" />
              Mark as “Sample”
            </label>
          </fieldset>
        </div>

        <Field name="image" label="Photo" hint="JPG, PNG or WebP, up to 4 MB. A portrait (4:5) photo looks best.">
          <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-ivory">
            {currentImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentImage} alt="Product photo preview" className="h-full w-full object-cover" />
            ) : (
              <span className="px-4 text-center text-[13px] text-ink/50">No photo — the illustration is shown</span>
            )}
          </div>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (preview) URL.revokeObjectURL(preview);
              setPreview(f ? URL.createObjectURL(f) : null);
              if (f) setRemoveImage(false);
            }}
            className="mt-3 block w-full text-[13px] text-ink/70 file:mr-3 file:rounded-lg file:border-0 file:bg-maroon file:px-3 file:py-2 file:text-[13px] file:font-medium file:text-gold-bright"
          />
          {piece?.image && !preview && (
            <label className="mt-2 flex items-center gap-2 text-[13px] text-ink/70">
              <input
                type="checkbox"
                name="removeImage"
                checked={removeImage}
                onChange={(e) => setRemoveImage(e.target.checked)}
                className="h-4 w-4 accent-[#3d0d19]"
              />
              Remove current photo
            </label>
          )}
        </Field>
      </div>
    </AdminForm>
  );
}
