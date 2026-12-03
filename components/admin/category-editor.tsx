"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { deleteCategory, saveCategory } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { AdminCategory } from "@/lib/types";

export function CategoryEditor({ category }: { category?: AdminCategory }) {
  const router = useRouter();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category));
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const result = await saveCategory(new FormData(event.currentTarget));
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!category && result.id) {
      router.push(`/admin/categories/${result.id}`);
      router.refresh();
      return;
    }
    setMessage("Saved.");
    router.refresh();
  }

  async function onDelete() {
    if (!category || !confirm(`Delete ${category.name}?`)) return;
    const result = await deleteCategory(category.id);
    if (result.error) {
      setError(result.error);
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
      {message ? <p className="form-ok">{message}</p> : null}
      <div className="admin-actions">
        <button className="btn btn-solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save category"}
        </button>
        {category ? (
          <button className="btn btn-line" type="button" onClick={onDelete}>
            Delete category
          </button>
        ) : null}
      </div>
    </form>
  );
}
