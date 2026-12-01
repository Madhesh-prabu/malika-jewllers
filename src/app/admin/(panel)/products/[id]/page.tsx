import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import PageHeading from "@/components/admin/PageHeading";
import ProductForm from "@/components/admin/ProductForm";
import { getStore } from "@/lib/store";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { pieces, rates } = await getStore();
  const piece = pieces.find((p) => p.id === id);
  if (!piece) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-[13px] text-ink/60 hover:text-maroon">
        ← All products
      </Link>
      <div className="mt-3">
        <PageHeading
          title={`Edit ${piece.name}`}
          description={`Code ${piece.code}`}
          action={
            piece.published && (
              <Link
                href={`/collections/${piece.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-maroon hover:underline"
              >
                View on website <ExternalLink aria-hidden className="h-4 w-4" />
              </Link>
            )
          }
        />
      </div>
      <ProductForm piece={piece} rates={rates} />
    </>
  );
}
