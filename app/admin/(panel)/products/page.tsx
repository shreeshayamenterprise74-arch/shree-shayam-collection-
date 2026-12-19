import Link from "next/link";
import { ProductRowActions } from "@/components/admin/row-actions";
import { listProducts, requireAdmin, requireSession } from "@/lib/admin";
import { priceLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireSession();
  const [, products] = await Promise.all([requireAdmin(), listProducts()]);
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
      <div className="admin-card">
        {products.length ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Order</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product, index) => (
                <tr key={product.id}>
                  <td>
                    <Link href={`/admin/products/${product.id}`}>{product.name}</Link>
                    {product.featured ? <span className="tag">Home</span> : null}
                  </td>
                  <td>{product.category}</td>
                  <td>{priceLabel(product.price)}</td>
                  <td>{product.active ? "On the shop" : "Hidden"}</td>
                  <td>
                    <ProductRowActions
                      id={product.id}
                      name={product.name}
                      first={index === 0}
                      last={index === products.length - 1}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No products yet.</p>
        )}
      </div>
    </>
  );
}
