"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import { AdminDialog } from "@/components/admin/dialog";
import { slugify } from "@/lib/format";
import type { AdminCategory } from "@/lib/types";

export function CategoryEditor({ category }: { category?: AdminCategory }) {
  const router = useRouter();
  const pendingForm = useRef<FormData | null>(null);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(formData: FormData) {
    setPending(true);
    setError("");
    const result = await saveCategory(formData);
    setPending(false);
    setConfirmSave(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!category && result.id) {
      router.push(`/admin/categories/${result.id}`);
      router.refresh();
      return;
    }
    setSaved(true);
    router.refresh();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (category) {
      pendingForm.current = formData;
      setConfirmSave(true);
      return;
    }
    await save(formData);
  }

  async function onDelete() {
    if (!category) return;
    setPending(true);
    const result = await deleteCategory(category.id);
    setPending(false);
    if (result.error) {
      setError(result.error);
      setConfirmDelete(false);
      return;
    }
    router.push("/admin/categories");
    router.refresh();
  }

  return (
    <form className="admin-card" onSubmit={onSubmit}>
      <input type="hidden" name="id" value={category?.id ?? ""} />
      <label className="field">
        <span className="field-label">Name</span>
        <input
          name="name"
          value={name}
          required
          onChange={(event) => {
            setName(event.target.value);
            if (!slugEdited) setSlug(slugify(event.target.value));
          }}
        />
      </label>
      <label className="field">
        <span className="field-label">Link name</span>
        <input
          name="slug"
          value={slug}
          required
          onChange={(event) => {
            setSlugEdited(true);
            setSlug(slugify(event.target.value));
          }}
        />
      </label>
      <label className="field">
        <span className="field-label">Description</span>
        <textarea name="blurb" rows={3} defaultValue={category?.blurb ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">
          Built-in picture name <em>(used until you upload a photo)</em>
        </span>
        <input name="imageKey" defaultValue={category?.imageKey ?? ""} placeholder="suits" />
      </label>
      <label className="field">
        <span className="field-label">Sort order</span>
        <input name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 0} />
      </label>
      <label className="check-field">
        <input name="active" type="checkbox" defaultChecked={category?.active ?? true} />
        <span>Show on the shop</span>
      </label>
      {category?.imageUrl ? (
        <figure className="admin-preview">
          <img src={category.imageUrl} alt="" />
          <label className="check-field">
            <input name="removeImage" type="checkbox" />
            <span>Remove this photo</span>
          </label>
        </figure>
      ) : null}
      <label className="field">
        <span className="field-label">Upload a photo</span>
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="admin-actions">
        <button className="btn btn-solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save category"}
        </button>
        {category ? (
          <button className="btn btn-line" type="button" onClick={() => setConfirmDelete(true)}>
            Delete category
          </button>
        ) : null}
      </div>
      <AdminDialog
        open={confirmSave}
        title="Update category"
        confirmLabel="Update"
        pending={pending}
        onCancel={() => setConfirmSave(false)}
        onConfirm={() => {
          if (pendingForm.current) void save(pendingForm.current);
        }}
      >
        <p>
          Save the changes to <strong>{category?.name}</strong>?
        </p>
      </AdminDialog>
      <AdminDialog
        open={saved}
        title="Category updated"
        tone="success"
        confirmLabel="Done"
        hideCancel
        onCancel={() => setSaved(false)}
        onConfirm={() => setSaved(false)}
      >
        <p>The category details are saved.</p>
      </AdminDialog>
      <AdminDialog
        open={confirmDelete}
        title="Delete category"
        tone="danger"
        confirmLabel="Delete"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void onDelete()}
      >
        <p>
          Delete <strong>{category?.name}</strong>? This cannot be undone.
        </p>
      </AdminDialog>
    </form>
  );
}
