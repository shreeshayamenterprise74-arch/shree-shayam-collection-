import Link from "next/link";
import { listCategories, requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdmin();
  const categories = await listCategories();
  return (
    <>
      <header className="admin-head admin-head-row">
        <div>
          <h1>Categories</h1>
        </div>
        <Link className="btn btn-solid" href="/admin/categories/new">
          Add category
        </Link>
      </header>
      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Link</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>
                  <Link href={`/admin/categories/${category.id}`}>{category.name}</Link>
                </td>
                <td>{category.slug}</td>
                <td>{category.active ? "On the shop" : "Hidden"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
