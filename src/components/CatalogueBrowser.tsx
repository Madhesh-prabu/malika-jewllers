"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronDown, Info, Search, SlidersHorizontal, X } from "lucide-react";
import PieceImage from "@/components/PieceImage";
import { WhatsAppIcon } from "@/components/icons";
import {
  availabilityLabel,
  enquiryHref,
  categories,
  purityLabel,
  purityOptions,
  type Availability,
  type Category,
  type Metal,
  type Purity,
} from "@/config/catalogue";
import { formatPrice } from "@/config/site";
import type { StoredPiece } from "@/lib/store";

type Piece = StoredPiece & { priceTotal: number | null };

type Sort = "newest" | "price-asc" | "price-desc" | "weight-asc" | "weight-desc" | "name";

const sortLabels: Record<Sort, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "weight-asc": "Weight: low to high",
  "weight-desc": "Weight: high to low",
  name: "Name: A–Z",
};

const label = "text-[10.5px] font-medium tracking-[0.26em] text-ink/60 uppercase";
const chip = (on: boolean) =>
  `rounded-md border px-4 py-2 text-[13px] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold ${
    on
      ? "border-maroon bg-maroon text-gold-bright"
      : "border-line bg-white/60 text-ink hover:border-gold"
  }`;
const selectCls =
  "w-full appearance-none border-b border-line bg-transparent py-2 pr-8 text-[15px] text-ink outline-none focus-visible:border-maroon";

export default function CatalogueBrowser({ pieces: all, whatsappNumber }: { pieces: Piece[]; whatsappNumber: string }) {
  const [category, setCategory] = useState<Category | "All">("All");
  const [metal, setMetal] = useState<Metal | null>(null);
  const [purity, setPurity] = useState<Purity[]>([]);
  const [availability, setAvailability] = useState<Availability | "any">("any");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Deep links such as /collections?category=Bangles (also from the footer and home page)
  const searchParams = useSearchParams();
  useEffect(() => {
    const c = searchParams.get("category");
    setCategory(c && (categories as readonly string[]).includes(c) ? (c as Category) : "All");
  }, [searchParams]);

  const pieces = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!metal || p.metal === metal) &&
        (purity.length === 0 || purity.includes(p.purity)) &&
        (availability === "any" || p.availability === availability) &&
        (!q ||
          [p.name, p.code, p.category, p.metal, p.purity, purityLabel(p.purity)].some((s) =>
            s.toLowerCase().includes(q),
          )),
    );
    // Pieces without a price (on enquiry) always go last.
    if (sort === "price-asc") return [...list].sort((a, b) => (a.priceTotal ?? 1e15) - (b.priceTotal ?? 1e15));
    if (sort === "price-desc") return [...list].sort((a, b) => (b.priceTotal ?? -1) - (a.priceTotal ?? -1));
    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "weight-asc") return [...list].sort((a, b) => (a.weight ?? 1e9) - (b.weight ?? 1e9));
    if (sort === "weight-desc") return [...list].sort((a, b) => (b.weight ?? -1) - (a.weight ?? -1));
    return list;
  }, [all, category, metal, purity, availability, query, sort]);

  const activeFilters =
    (metal ? 1 : 0) + purity.length + (availability !== "any" ? 1 : 0) + (category !== "All" ? 1 : 0);

  function clearAll() {
    setCategory("All");
    setMetal(null);
    setPurity([]);
    setAvailability("any");
    setQuery("");
  }

  const tabs: (Category | "All")[] = ["All", ...categories];

  return (
    <div>
      {/* category tabs */}
      <nav
        aria-label="Categories"
        className="sticky top-0 z-20 border-y border-line bg-ivory/90 backdrop-blur-md"
      >
        <ul className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-4 [scrollbar-width:none] sm:px-8">
          {tabs.map((t) => {
            const on = category === t;
            return (
              <li key={t} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setCategory(t)}
                  aria-pressed={on}
                  className={`relative block py-4 text-[11.5px] tracking-[0.2em] whitespace-nowrap uppercase outline-none transition-colors focus-visible:text-maroon ${
                    on ? "font-semibold text-maroon" : "text-ink/65 hover:text-maroon"
                  }`}
                >
                  {t}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 h-[2px] bg-maroon transition-transform duration-300 ${
                      on ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 pb-20 sm:px-8 lg:grid-cols-[250px_1fr] lg:gap-12 lg:pt-10">
        {/* mobile filter toggle */}
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="catalogue-filters"
          className="flex items-center justify-between rounded-md border border-line bg-white/60 px-4 py-3 text-[13px] font-medium tracking-[0.16em] text-maroon uppercase lg:hidden"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            Filters{activeFilters > 0 && ` (${activeFilters})`}
          </span>
          <ChevronDown
            aria-hidden
            className={`h-4 w-4 transition-transform ${filtersOpen ? "rotate-180" : ""}`}
          />
        </button>

        {/* filters */}
        <aside
          id="catalogue-filters"
          aria-label="Filters"
          className={`${filtersOpen ? "block" : "hidden"} space-y-8 lg:sticky lg:top-20 lg:block lg:self-start`}
        >
          <fieldset>
            <legend className={label}>Metal</legend>
            <div className="mt-3 flex gap-2">
              {(["Gold", "Silver"] as Metal[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={metal === m}
                  onClick={() => setMetal(metal === m ? null : m)}
                  className={chip(metal === m)}
                >
                  {m}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={label}>Purity</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {purityOptions.map((p) => {
                const on = purity.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPurity(on ? purity.filter((x) => x !== p) : [...purity, p])}
                    className={chip(on)}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-[11.5px] text-ink/55">916 = 22K hallmark · 925 / 999 = silver purity</p>
          </fieldset>

          <div>
            <label htmlFor="cat-select" className={label}>
              Category
            </label>
            <div className="relative mt-2">
              <select
                id="cat-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category | "All")}
                className={selectCls}
              >
                <option value="All">All categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-1 h-4 w-4 -translate-y-1/2 text-ink/60" />
            </div>
          </div>

          <div>
            <label htmlFor="avail-select" className={label}>
              Availability
            </label>
            <div className="relative mt-2">
              <select
                id="avail-select"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as Availability | "any")}
                className={selectCls}
              >
                <option value="any">Any</option>
                <option value="showroom">{availabilityLabel.showroom}</option>
                <option value="order">{availabilityLabel.order}</option>
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-1 h-4 w-4 -translate-y-1/2 text-ink/60" />
            </div>
          </div>

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 text-[12px] tracking-[0.16em] text-maroon uppercase underline-offset-4 hover:underline"
            >
              <X aria-hidden className="h-3.5 w-3.5" /> Clear all
            </button>
          )}
        </aside>

        {/* results */}
        <section aria-label="Pieces">
          <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
            <label className="relative block w-full sm:max-w-sm">
              <span className="sr-only">Search pieces</span>
              <Search aria-hidden className="absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 text-ink/50" strokeWidth={1.75} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, code or purity"
                className="w-full border-b border-line bg-transparent py-2 pl-7 text-[15px] text-ink outline-none placeholder:text-ink/45 focus-visible:border-maroon"
              />
            </label>
            <div className="flex items-center gap-3">
              <label htmlFor="sort-select" className={label}>
                Sort
              </label>
              <div className="relative">
                <select
                  id="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className={`${selectCls} w-auto`}
                >
                  {(Object.keys(sortLabels) as Sort[]).map((s) => (
                    <option key={s} value={s}>
                      {sortLabels[s]}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-1 h-4 w-4 -translate-y-1/2 text-ink/60" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 py-4 text-[12.5px] text-ink/60">
            <p aria-live="polite">
              {pieces.length} {pieces.length === 1 ? "piece" : "pieces"}
            </p>
            {all.some((p) => p.sample) && (
              <p className="flex items-center gap-1.5">
                <Info aria-hidden className="h-3.5 w-3.5" strokeWidth={1.75} />
                Pieces marked “Sample” are for design review — not current stock.
              </p>
            )}
          </div>

          {pieces.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center">
              <p className="font-serif text-[22px] text-maroon">No pieces match these filters.</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 rounded-full bg-maroon px-5 py-2 text-[11px] font-semibold tracking-[0.18em] text-gold-bright uppercase"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:[&>li:nth-child(3n+2)]:mt-12">
              {pieces.map((p, i) => (
                <PieceCard key={p.id} piece={p} priority={i < 3} whatsappNumber={whatsappNumber} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function PieceCard({ piece: p, priority, whatsappNumber }: { piece: Piece; priority: boolean; whatsappNumber: string }) {
  return (
    <li className="fade-up group">
      <Link href={`/collections/${p.slug}`} className="relative block outline-none focus-visible:ring-2 focus-visible:ring-gold">
        <PieceImage
          piece={p}
          priority={priority}
          sizes="(min-width: 1024px) 300px, 45vw"
          className="aspect-[4/5] shadow-[0_18px_36px_-24px_rgba(61,13,25,0.7)]"
        />
        {p.sample && (
  <span className="absolute top-3 left-3 bg-ivory/90 px-2 py-1 text-[9.5px] font-medium tracking-[0.2em] text-ink/70 uppercase">
          Sample
        </span>
        )}
        <span className="sr-only">View details of {p.name}</span>
      </Link>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10px] tracking-[0.18em] text-ink/55 uppercase sm:text-[11px]">
        <span>{p.code}</span>
        <span>
          {p.metal === "Gold" ? `Gold · ${purityLabel(p.purity)}` : purityLabel(p.purity)}
        </span>
      </div>
      <h3 className="mt-1.5 font-serif text-[18px] leading-snug text-maroon sm:text-[22px]">
        <Link href={`/collections/${p.slug}`} className="outline-none hover:underline focus-visible:underline">
          {p.name}
        </Link>
      </h3>
      <p className="mt-1 text-[12.5px] text-ink/65 sm:text-[13.5px]">
        {p.weight !== undefined && <>{p.weight} g gross · </>}
        <span className={p.availability === "showroom" ? "text-[#3f7a4a]" : "text-[#a5772a]"}>
          {availabilityLabel[p.availability]}
        </span>
      </p>
      {p.priceTotal !== null ? (
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
          <span className="font-serif text-[19px] text-maroon tabular-nums sm:text-[21px]">{formatPrice(p.priceTotal)}</span>
          <span className="text-[11px] text-ink/55">
            {p.priceMode === "live" ? "at today's rate · incl. GST" : "incl. GST"}
          </span>
        </p>
      ) : (
        <p className="mt-1 text-[13.5px] text-ink">Price on enquiry</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] font-semibold tracking-[0.2em] uppercase sm:text-[11.5px]">
        <a
          href={enquiryHref(p, whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Enquire about ${p.name} on WhatsApp (opens in a new tab)`}
          className="inline-flex items-center gap-1.5 text-maroon outline-none hover:text-wine-soft focus-visible:underline"
        >
          <WhatsAppIcon aria-hidden className="h-4 w-4" />
          Enquire
        </a>
        <Link
          href={`/collections/${p.slug}`}
          aria-label={`Details of ${p.name}`}
          className="inline-flex items-center gap-1 text-ink/65 outline-none hover:text-maroon focus-visible:underline"
        >
          Details
          <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
        </Link>
      </div>
    </li>
  );
}
