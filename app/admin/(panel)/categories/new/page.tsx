import { CategoryEditor } from "@/components/admin/category-editor";

export const dynamic = "force-dynamic";

export default function NewCategoryPage() {
  return (
    <>
      <header className="admin-head">
        <h1>New category</h1>
      </header>
      <CategoryEditor />
    </>
  );
}
