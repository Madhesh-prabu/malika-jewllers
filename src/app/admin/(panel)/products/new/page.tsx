import Link from "next/link";
import PageHeading from "@/components/admin/PageHeading";
import ProductForm from "@/components/admin/ProductForm";
import { getRates } from "@/lib/store";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  const rates = await getRates();
  return (
    <>
      <Link href="/admin/products" className="text-[13px] text-ink/60 hover:text-maroon">
        ← All products
      </Link>
      <div className="mt-3">
        <PageHeading title="Add product" description="The new piece appears in the Collections catalogue as soon as it is saved." />
      </div>
      <ProductForm rates={rates} />
    </>
  );
}
