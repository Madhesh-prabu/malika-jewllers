"use client";

import { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { formatPrice } from "@/config/site";

type Karat = "24K" | "22K";

const quick = [1000, 5000, 10000, 25000];

/** Amount ↔ grams at today's rate. */
export default function GoldCalculator({ rates }: { rates: Partial<Record<Karat, number>> }) {
  const karats = (["24K", "22K"] as Karat[]).filter((k) => rates[k]);
  const [karat, setKarat] = useState<Karat>(karats[0] ?? "24K");
  const [mode, setMode] = useState<"amount" | "grams">("amount");
  const [value, setValue] = useState("5000");

  const rate = rates[karat] ?? 0;
  const n = Number(value.replace(/[₹,\s]/g, ""));
  const valid = Number.isFinite(n) && n > 0 && rate > 0;
  const result = !valid ? null : mode === "amount" ? Math.floor((n / rate) * 1000) / 1000 : Math.round(n * rate);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-gold bg-[radial-gradient(ellipse_at_30%_0%,#6e1729_0%,#3d0d19_75%)] p-6 text-ivory shadow-[0_24px_50px_-26px_rgba(61,13,25,0.8)] sm:p-9">
      <span aria-hidden className="lattice-dark pointer-events-none absolute inset-0" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Gold purity" className="inline-flex rounded-full border border-gold/40 bg-black/15 p-1">
            {karats.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={karat === k}
                onClick={() => setKarat(k)}
                className={`rounded-full px-4 py-1.5 text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  karat === k ? "bg-gold-bright text-maroon" : "text-ivory/75 hover:text-ivory"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <p className="text-[13px] text-ivory/70">
            Today: <span className="font-semibold text-gold-bright">{formatPrice(rate)}/g</span>
          </p>
        </div>

        <div className="mt-6 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <label className="block">
            <span className="text-[12px] tracking-[0.18em] text-ivory/60 uppercase">
              {mode === "amount" ? "Amount (₹)" : "Weight (grams)"}
            </span>
            <input
              inputMode="decimal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gold/40 bg-white/95 px-4 py-3 font-serif text-[26px] text-maroon outline-none focus:border-gold-bright focus:ring-2 focus:ring-gold-bright/40"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === "amount" ? "grams" : "amount"));
              setValue(mode === "amount" ? "1" : "5000");
            }}
            aria-label="Switch between amount and grams"
            className="mx-auto mt-5 flex h-11 w-11 items-center justify-center rounded-full bg-gold-bright text-maroon outline-none transition-transform hover:rotate-180 focus-visible:ring-2 focus-visible:ring-ivory"
          >
            <ArrowLeftRight aria-hidden className="h-5 w-5" />
          </button>
          <div aria-live="polite">
            <span className="text-[12px] tracking-[0.18em] text-ivory/60 uppercase">
              {mode === "amount" ? `You get (${karat} gold)` : "It costs"}
            </span>
            <p className="foil-gold mt-1.5 font-serif text-[40px] leading-tight tabular-nums">
              {result === null ? "—" : mode === "amount" ? `${result.toFixed(3)} g` : formatPrice(result)}
            </p>
          </div>
        </div>

        {mode === "amount" && (
          <div className="mt-4 flex flex-wrap gap-2">
            {quick.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setValue(String(q))}
                className="rounded-full border border-gold/40 px-3.5 py-1 text-[13px] text-ivory/85 hover:border-gold-bright hover:text-gold-bright"
              >
                {formatPrice(q)}
              </button>
            ))}
          </div>
        )}

        <p className="mt-5 text-[12px] leading-relaxed text-ivory/55">
          Value of pure gold at today&apos;s rate, before 3% GST and making charges. For guidance only.
        </p>
      </div>
    </div>
  );
}
