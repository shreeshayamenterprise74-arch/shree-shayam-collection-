import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/product-editor";
import { getProduct, listCategories, requireAdmin, requireSession } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const [, product, categories] = await Promise.all([requireAdmin(), getProduct(id), listCategories()]);
  if (!product) notFound();
  return (
    <>
      <header className="admin-head">
        <h1>{product.name}</h1>
      </header>
      <ProductEditor categories={categories} product={product} />
    </>
  );
}
