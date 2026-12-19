import Link from "next/link";
import { CategoryRowActions } from "@/components/admin/row-actions";
import { listCategories, requireAdmin, requireSession } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireSession();
  const [, categories] = await Promise.all([requireAdmin(), listCategories()]);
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category, index) => (
              <tr key={category.id}>
                <td className="admin-table-title">
                  <Link href={`/admin/categories/${category.id}`}>{category.name}</Link>
                </td>
                <td data-label="Link">{category.slug}</td>
                <td data-label="Status">{category.active ? "On the shop" : "Hidden"}</td>
                <td className="admin-table-actions">
                  <CategoryRowActions
                    id={category.id}
                    name={category.name}
                    first={index === 0}
                    last={index === categories.length - 1}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
