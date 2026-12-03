import { ProductEditor } from "@/components/admin/product-editor";
import { listCategories } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await listCategories();
  return (
    <>
      <header className="admin-head">
        <h1>New product</h1>
      </header>
      {categories.length ? (
        <ProductEditor categories={categories} />
      ) : (
        <p className="admin-card">Create a category before adding a product.</p>
      )}
    </>
  );
}
