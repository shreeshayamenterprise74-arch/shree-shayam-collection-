"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import type { AdminCategory, AdminProduct } from "@/lib/types";

export function ProductEditor({ categories, product }: { categories: AdminCategory[]; product?: AdminProduct }) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const result = await saveProduct(new FormData(event.currentTarget));
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (!product && result.id) {
      router.push(`/admin/products/${result.id}`);
      router.refresh();
      return;
    }
    setMessage("Saved.");
    router.refresh();
  }

  async function onDelete() {
    if (!product || !confirm(`Delete ${product.name}?`)) return;
    const result = await deleteProduct(product.id);
    if (result.error) {
      setError(result.error);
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
      {message ? <p className="form-ok">{message}</p> : null}
      <div className="admin-actions">
        <button className="btn btn-solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save product"}
        </button>
        {product ? (
          <button className="btn btn-line" type="button" onClick={onDelete}>
            Delete product
          </button>
        ) : null}
      </div>
    </form>
  );
}
