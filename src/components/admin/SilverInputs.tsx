"use client";

import { useState } from "react";
import { Field, inputCls } from "@/components/admin/AdminForm";

/** Silver per gram + per kg, with per-kg optionally calculated as gram × 1000. */
export default function SilverInputs({ perGram, perKg }: { perGram: number; perKg: number }) {
  const [gram, setGram] = useState(String(perGram));
  const [kg, setKg] = useState(String(perKg));
  const [auto, setAuto] = useState(perKg === perGram * 1000);

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field name="silverPerGram" label="Silver — ₹ per gram">
        <input
          id="silverPerGram"
          name="silverPerGram"
          inputMode="decimal"
          value={gram}
          onChange={(e) => {
            setGram(e.target.value);
            const n = Number(e.target.value.replace(/[₹,\s]/g, ""));
            if (auto && Number.isFinite(n) && n > 0) setKg(String(Math.round(n * 1000 * 100) / 100));
          }}
          className={inputCls}
        />
      </Field>
      <Field name="silverPerKg" label="Silver — ₹ per kg">
        <input
          id="silverPerKg"
          name="silverPerKg"
          inputMode="decimal"
          value={kg}
          readOnly={auto}
          onChange={(e) => setKg(e.target.value)}
          className={`${inputCls} read-only:bg-ivory`}
        />
        <label className="mt-2 flex items-center gap-2 text-[12.5px] text-ink/65">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => {
              setAuto(e.target.checked);
              const n = Number(gram.replace(/[₹,\s]/g, ""));
              if (e.target.checked && Number.isFinite(n) && n > 0) setKg(String(Math.round(n * 1000 * 100) / 100));
            }}
            className="h-4 w-4 accent-[#3d0d19]"
          />
          Calculate as per-gram rate × 1000
        </label>
      </Field>
    </div>
  );
}
