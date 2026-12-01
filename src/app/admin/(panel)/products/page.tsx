import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteAllSamples, deletePiece, togglePublished } from "@/app/admin/actions";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import PageHeading from "@/components/admin/PageHeading";
import PieceImage from "@/components/PieceImage";
import { availabilityLabel, categories, purityLabel } from "@/config/catalogue";
import { formatPrice } from "@/config/site";
import { priceOf } from "@/lib/pricing";
import { getStore } from "@/lib/store";

export const metadata = { title: "Products" };

type SP = Promise<{ q?: string; category?: string; status?: string; saved?: string }>;

const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink/70 outline-none transition-colors hover:border-maroon hover:text-maroon focus-visible:ring-2 focus-visible:ring-gold";

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const { q = "", category = "", status = "", saved } = await searchParams;
  const { pieces, rates } = await getStore();

  const query = q.trim().toLowerCase();
  const list = pieces.filter(
    (p) =>
      (!category || p.category === category) &&
      (!status || (status === "live" ? p.published : !p.published)) &&
      (!query || [p.name, p.code, p.category].some((s) => s.toLowerCase().includes(query))),
  );
  const samples = pieces.filter((p) => p.sample).length;

  return (
    <>
      <PageHeading
        title="Products"
        description="Add, edit, hide or delete the pieces shown in the Collections catalogue."
        action={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-lg bg-maroon px-5 py-3 text-[14px] font-semibold text-gold-bright hover:bg-wine-soft"
          >
            <Plus aria-hidden className="h-4 w-4" /> Add product
          </Link>
        }
      />

      {saved && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
          <CheckCircle2 aria-hidden className="h-4 w-4" /> “{saved}” saved.
        </p>
      )}

      <form className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-4" role="search">
        <label className="relative min-w-[200px] flex-1">
          <span className="sr-only">Search products</span>
          <Search aria-hidden className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink/45" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search name or code"
            className="w-full rounded-lg border border-line py-2.5 pr-3 pl-9 text-[14px] outline-none focus:border-maroon"
          />
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select name="category" defaultValue={category} className="rounded-lg border border-line bg-white px-3 py-2.5 text-[14px]">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select name="status" defaultValue={status} className="rounded-lg border border-line bg-white px-3 py-2.5 text-[14px]">
            <option value="">Any status</option>
            <option value="live">On website</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
        <button type="submit" className="rounded-lg border border-maroon px-4 py-2.5 text-[14px] font-medium text-maroon hover:bg-maroon hover:text-gold-bright">
          Filter
        </button>
        {(q || category || status) && (
          <Link href="/admin/products" className="px-2 py-2.5 text-[13px] text-ink/60 hover:text-maroon">
            Clear
          </Link>
        )}
      </form>

      <p className="mb-3 text-[13px] text-ink/60">
        Showing {list.length} of {pieces.length} products
      </p>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center text-[14px] text-ink/60">
          No products found.
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {list.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
              <PieceImage piece={p} sizes="64px" className="aspect-square w-16 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">{p.name}</span>
                  {p.published ? (
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-800">On website</span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">Hidden</span>
                  )}
                  {p.sample && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">Sample</span>
                  )}
                </p>
                <p className="mt-0.5 text-[13px] text-ink/60">
                  {p.code} · {p.category} · {p.metal === "Gold" ? `Gold ${purityLabel(p.purity)}` : purityLabel(p.purity)}
                  {p.weight !== undefined && ` · ${p.weight} g`} · {availabilityLabel[p.availability]}
                </p>
                <p className="mt-0.5 text-[13px]">
                  {(() => {
                    const pr = priceOf(p, rates);
                    if (pr.mode === "enquiry") return <span className="text-ink/50">Price on enquiry</span>;
                    return (
                      <>
                        <span className="font-semibold text-maroon">{formatPrice(pr.total)}</span>{" "}
                        <span className="text-ink/50">
                          {pr.mode === "live" ? `today's rate · ${pr.makingPercent}% making` : "fixed price"}
                        </span>
                      </>
                    );
                  })()}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/admin/products/${p.id}`} className={iconBtn} aria-label={`Edit ${p.name}`} title="Edit">
                  <Pencil aria-hidden className="h-4 w-4" />
                </Link>
                <form action={togglePublished}>
                  <input type="hidden" name="id" value={p.id} />
                  <button
                    type="submit"
                    className={iconBtn}
                    aria-label={p.published ? `Hide ${p.name} from website` : `Show ${p.name} on website`}
                    title={p.published ? "Hide from website" : "Show on website"}
                  >
                    {p.published ? <EyeOff aria-hidden className="h-4 w-4" /> : <Eye aria-hidden className="h-4 w-4" />}
                  </button>
                </form>
                <form action={deletePiece}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmSubmit
                    message={`Delete “${p.name}” (${p.code})? This cannot be undone.`}
                    ariaLabel={`Delete ${p.name}`}
                    className={`${iconBtn} hover:border-red-600 hover:text-red-700`}
                  >
                    <Trash2 aria-hidden className="h-4 w-4" />
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      {samples > 0 && (
        <form action={deleteAllSamples} className="mt-8 rounded-2xl border border-red-200 bg-white p-5">
          <p className="text-[14px] text-ink">
            {samples} sample product{samples === 1 ? " is" : "s are"} still in the catalogue.
          </p>
          <p className="mt-1 text-[13px] text-ink/60">Once your real products are added, remove all samples in one go.</p>
          <ConfirmSubmit
            message={`Delete all ${samples} sample products? This cannot be undone.`}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-600 px-4 py-2 text-[13.5px] font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 aria-hidden className="h-4 w-4" /> Delete all samples
          </ConfirmSubmit>
        </form>
      )}
    </>
  );
}
