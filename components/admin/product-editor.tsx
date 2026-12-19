"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { AdminDialog } from "@/components/admin/dialog";
import { slugify } from "@/lib/format";
import type { AdminCategory, AdminProduct } from "@/lib/types";

export function ProductEditor({ categories, product }: { categories: AdminCategory[]; product?: AdminProduct }) {
  const router = useRouter();
  const pendingForm = useRef<FormData | null>(null);
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(formData: FormData) {
    setPending(true);
    setError("");
    const result = await saveProduct(formData);
    setPending(false);
    setConfirmSave(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!product && result.id) {
      router.push(`/admin/products/${result.id}`);
      router.refresh();
      return;
    }
    setSaved(true);
    router.refresh();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (product) {
      pendingForm.current = formData;
      setConfirmSave(true);
      return;
    }
    await save(formData);
  }

  async function onDelete() {
    if (!product) return;
    setPending(true);
    const result = await deleteProduct(product.id);
    setPending(false);
    if (result.error) {
      setError(result.error);
      setConfirmDelete(false);
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form className="admin-card" onSubmit={onSubmit}>
      <input type="hidden" name="id" value={product?.id ?? ""} />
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
        <span className="field-label">Category</span>
        <select name="categoryId" defaultValue={product?.categoryId ?? categories[0]?.id ?? ""} required>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field-label">Description</span>
        <textarea name="blurb" rows={4} defaultValue={product?.blurb ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">
          Price in rupees <em>(leave blank to ask on WhatsApp)</em>
        </span>
        <input name="price" type="number" min="0" step="1" defaultValue={product?.price ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Sizes, separated by commas</span>
        <input name="sizes" defaultValue={(product?.sizes ?? ["S", "M", "L", "XL", "To confirm"]).join(", ")} />
      </label>
      <label className="field">
        <span className="field-label">
          Built-in picture name <em>(used until you upload photos)</em>
        </span>
        <input name="imageKey" defaultValue={product?.imageKey ?? ""} placeholder="daily-suits" />
      </label>
      <label className="field">
        <span className="field-label">Sort order</span>
        <input name="sortOrder" type="number" defaultValue={product?.sortOrder ?? 0} />
      </label>
      <label className="check-field">
        <input name="featured" type="checkbox" defaultChecked={product?.featured ?? false} />
        <span>Show on the home page</span>
      </label>
      <label className="check-field">
        <input name="active" type="checkbox" defaultChecked={product?.active ?? true} />
        <span>Show on the shop</span>
      </label>
      {product?.images.length ? (
        <fieldset className="admin-photos">
          <legend>Photos already uploaded</legend>
          {product.images.map((image) => (
            <label key={image.id} className="admin-photo">
              <img src={image.url} alt="" />
              <span>
                <input name="removeImage" type="checkbox" value={image.id} /> Remove
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}
      <label className="field">
        <span className="field-label">Upload photos</span>
        <input name="images" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="admin-actions">
        <button className="btn btn-solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save product"}
        </button>
        {product ? (
          <button className="btn btn-line" type="button" onClick={() => setConfirmDelete(true)}>
            Delete product
          </button>
        ) : null}
      </div>
      <AdminDialog
        open={confirmSave}
        title="Update product"
        confirmLabel="Update"
        pending={pending}
        onCancel={() => setConfirmSave(false)}
        onConfirm={() => {
          if (pendingForm.current) void save(pendingForm.current);
        }}
      >
        <p>
          Save the changes to <strong>{product?.name}</strong>?
        </p>
      </AdminDialog>
      <AdminDialog
        open={saved}
        title="Product updated"
        tone="success"
        confirmLabel="Done"
        hideCancel
        onCancel={() => setSaved(false)}
        onConfirm={() => setSaved(false)}
      >
        <p>The product details are saved.</p>
      </AdminDialog>
      <AdminDialog
        open={confirmDelete}
        title="Delete product"
        tone="danger"
        confirmLabel="Delete"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void onDelete()}
      >
        <p>
          Delete <strong>{product?.name}</strong>? This cannot be undone.
        </p>
      </AdminDialog>
    </form>
  );
}
