"use client";

import { useState } from "react";

type Point = { date: string; visitors: number; views: number; enquiries: number };
type Metric = "visitors" | "views" | "enquiries";

const metrics: { key: Metric; label: string }[] = [
  { key: "visitors", label: "Visitors" },
  { key: "views", label: "Page views" },
  { key: "enquiries", label: "Enquiries" },
];

function niceMax(v: number) {
  if (v <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 5 ? 5 : 10;
  return step * pow;
}

const fmtDay = (d: string, long = false) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(long ? { weekday: "short" } : {}),
    timeZone: "UTC",
  });

/** Daily bars for one metric at a time, with a hover/focus tooltip and a table fallback. */
export default function TrafficChart({ series }: { series: Point[] }) {
  const [metric, setMetric] = useState<Metric>("visitors");
  const [active, setActive] = useState<number | null>(null);
  const [table, setTable] = useState(false);

  const values = series.map((p) => p[metric]);
  const max = niceMax(Math.max(...values, 0));
  const ticks = [max, max / 2, 0];
  const labelEvery = Math.ceil(series.length / 7);
  const label = metrics.find((m) => m.key === metric)!.label;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Metric" className="inline-flex rounded-lg border border-line bg-ivory p-1">
          {metrics.map((m) => (
            <button
              key={m.key}
              role="tab"
              type="button"
              aria-selected={metric === m.key}
              onClick={() => setMetric(m.key)}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                metric === m.key ? "bg-white text-maroon shadow-sm" : "text-ink/60 hover:text-ink"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setTable((t) => !t)}
          aria-pressed={table}
          className="text-[12.5px] text-ink/60 underline-offset-4 hover:text-maroon hover:underline"
        >
          {table ? "Show chart" : "Show as table"}
        </button>
      </div>

      {table ? (
        <div className="mt-4 max-h-[260px] overflow-y-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-white text-[11.5px] text-ink/55 uppercase">
              <tr>
                <th className="py-1.5 font-medium">Day</th>
                <th className="py-1.5 text-right font-medium">Visitors</th>
                <th className="py-1.5 text-right font-medium">Page views</th>
                <th className="py-1.5 text-right font-medium">Enquiries</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {[...series].reverse().map((p) => (
                <tr key={p.date}>
                  <td className="py-1.5 text-ink/70">{fmtDay(p.date, true)}</td>
                  <td className="py-1.5 text-right">{p.visitors}</td>
                  <td className="py-1.5 text-right">{p.views}</td>
                  <td className="py-1.5 text-right">{p.enquiries}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 flex gap-2">
          {/* y-axis */}
          <div aria-hidden className="relative h-[220px] w-8 shrink-0 text-right text-[11px] text-ink/45 tabular-nums">
            {ticks.map((t, i) => (
              <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${(i / 2) * 100}%` }}>
                {t}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div
              className="relative h-[220px]"
              role="img"
              aria-label={`${label} per day over the last ${series.length} days. Highest: ${Math.max(...values, 0)}.`}
              onMouseLeave={() => setActive(null)}
            >
              {/* recessive grid */}
              {ticks.map((_, i) => (
                <div
                  key={i}
                  aria-hidden
                  className={`absolute inset-x-0 border-t ${i === 2 ? "border-ink/25" : "border-dashed border-line"}`}
                  style={{ top: `${(i / 2) * 100}%` }}
                />
              ))}

              <div className="absolute inset-0 flex items-end gap-[2px]">
                {series.map((p, i) => {
                  const v = p[metric];
                  const h = max ? (v / max) * 100 : 0;
                  return (
                    <button
                      key={p.date}
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onBlur={() => setActive(null)}
                      aria-label={`${fmtDay(p.date, true)}: ${v} ${label.toLowerCase()}`}
                      className="group relative flex h-full flex-1 items-end outline-none"
                    >
                      <span
                        className={`block w-full rounded-t-[4px] transition-colors ${
                          active === i ? "bg-maroon" : "bg-[#9b3a4f] group-focus-visible:bg-maroon"
                        }`}
                        style={{ height: v > 0 ? `max(${h}%, 2px)` : "0" }}
                      />
                    </button>
                  );
                })}
              </div>

              {active !== null && (
                <div
                  role="status"
                  className={`pointer-events-none absolute z-10 rounded-lg border border-line bg-white px-3 py-2 text-[12.5px] whitespace-nowrap shadow-lg ${
                    active >= series.length / 2 ? "-translate-x-full" : ""
                  }`}
                  style={{
                    // Beside the bar (left of it in the right half, right of it in the left half), level with its top.
                    left:
                      active >= series.length / 2
                        ? `calc(${(active / series.length) * 100}% - 8px)`
                        : `calc(${((active + 1) / series.length) * 100}% + 8px)`,
                    top: `clamp(0px, calc(${100 - (max ? (series[active][metric] / max) * 100 : 0)}% - 20px), calc(100% - 56px))`,
                  }}
                >
                  <p className="text-ink/60">{fmtDay(series[active].date, true)}</p>
                  <p className="mt-0.5 font-semibold text-ink tabular-nums">
                    {series[active][metric]} {label.toLowerCase()}
                  </p>
                </div>
              )}
            </div>

            {/* x-axis */}
            <div aria-hidden className="mt-2 flex gap-[2px] text-[11px] text-ink/45">
              {series.map((p, i) => (
                <span key={p.date} className="flex-1 text-center whitespace-nowrap">
                  {(series.length - 1 - i) % labelEvery === 0 ? fmtDay(p.date) : ""}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
