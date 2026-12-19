import Link from "next/link";
import { ProductList } from "@/components/admin/product-list";
import { listCategories, listProducts, requireAdmin, requireSession } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireSession();
  const [, products, categories] = await Promise.all([requireAdmin(), listProducts(), listCategories()]);
  return (
    <>
      <header className="admin-head admin-head-row">
        <div>
          <h1>Products</h1>
        </div>
        <Link className="btn btn-solid" href="/admin/products/new">
          Add product
        </Link>
      </header>
      <ProductList
        products={products}
        categories={categories.map((category) => ({ id: category.id, name: category.name }))}
      />
    </>
  );
}
