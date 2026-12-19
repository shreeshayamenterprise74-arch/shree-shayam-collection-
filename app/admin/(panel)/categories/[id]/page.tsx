import { notFound } from "next/navigation";
import { CategoryEditor } from "@/components/admin/category-editor";
import { getCategory, requireAdmin, requireSession } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const [, category] = await Promise.all([requireAdmin(), getCategory(id)]);
  if (!category) notFound();
  return (
    <>
      <header className="admin-head">
        <h1>{category.name}</h1>
      </header>
      <CategoryEditor category={category} />
    </>
  );
}
