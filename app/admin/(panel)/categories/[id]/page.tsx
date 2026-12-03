import { notFound } from "next/navigation";
import { CategoryEditor } from "@/components/admin/category-editor";
import { getCategory } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await getCategory(id);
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
