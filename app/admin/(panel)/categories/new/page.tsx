import { CategoryEditor } from "@/components/admin/category-editor";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function NewCategoryPage() {
  await requireAdmin();
  return (
    <>
      <header className="admin-head">
        <h1>New category</h1>
      </header>
      <CategoryEditor />
    </>
  );
}
