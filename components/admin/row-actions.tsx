"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteCategory, deleteInquiry, deleteProduct, moveCategory, moveProduct } from "@/app/admin/actions";

export function CategoryRowActions({ id, name, first, last }: { id: string; name: string; first: boolean; last: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<{ error?: string }>) {
    setPending(true);
    setError("");
    const result = await action();
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="admin-row-actions">
      <button type="button" className="btn btn-line" disabled={pending || first} onClick={() => run(() => moveCategory(id, "up"))}>
        Up
      </button>
      <button type="button" className="btn btn-line" disabled={pending || last} onClick={() => run(() => moveCategory(id, "down"))}>
        Down
      </button>
      <a className="btn btn-line" href={`/admin/categories/${id}`}>
        Edit
      </a>
      <button
        type="button"
        className="btn btn-line"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Delete ${name}?`)) return;
          run(() => deleteCategory(id));
        }}
      >
        Delete
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}

export function ProductRowActions({ id, name, first, last }: { id: string; name: string; first: boolean; last: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<{ error?: string }>) {
    setPending(true);
    setError("");
    const result = await action();
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="admin-row-actions">
      <button type="button" className="btn btn-line" disabled={pending || first} onClick={() => run(() => moveProduct(id, "up"))}>
        Up
      </button>
      <button type="button" className="btn btn-line" disabled={pending || last} onClick={() => run(() => moveProduct(id, "down"))}>
        Down
      </button>
      <a className="btn btn-line" href={`/admin/products/${id}`}>
        Edit
      </a>
      <button
        type="button"
        className="btn btn-line"
        disabled={pending}
        onClick={() => {
          if (!confirm(`Delete ${name}?`)) return;
          run(async () => {
            const result = await deleteProduct(id);
            if (!result.error) router.push("/admin/products");
            return result;
          });
        }}
      >
        Delete
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}

export function InquiryRowActions({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="admin-row-actions">
      <a className="btn btn-line" href={`/admin/inquiries/${id}`}>
        Edit
      </a>
      <button
        type="button"
        className="btn btn-line"
        disabled={pending}
        onClick={async () => {
          if (!confirm(`Delete ${label}?`)) return;
          setPending(true);
          setError("");
          const result = await deleteInquiry(id);
          setPending(false);
          if (result.error) {
            setError(result.error);
            return;
          }
          router.refresh();
        }}
      >
        Delete
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}
