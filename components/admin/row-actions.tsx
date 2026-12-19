"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteCategory, deleteInquiry, deleteProduct, moveCategory, moveProduct } from "@/app/admin/actions";
import { AdminDialog } from "@/components/admin/dialog";

export function CategoryRowActions({ id, name, first, last }: { id: string; name: string; first: boolean; last: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function run(action: () => Promise<{ error?: string }>) {
    setPending(true);
    setError("");
    const result = await action();
    setPending(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    router.refresh();
    return true;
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
      <button type="button" className="btn btn-line" disabled={pending} onClick={() => setConfirmDelete(true)}>
        Delete
      </button>
      {error ? <p className="form-error">{error}</p> : null}
      <AdminDialog
        open={confirmDelete}
        title="Delete category"
        tone="danger"
        confirmLabel="Delete"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          const ok = await run(() => deleteCategory(id));
          if (ok) setConfirmDelete(false);
        }}
      >
        <p>
          Delete <strong>{name}</strong>? This cannot be undone.
        </p>
      </AdminDialog>
    </div>
  );
}

export function ProductRowActions({
  id,
  name,
  categoryId,
  first,
  last,
}: {
  id: string;
  name: string;
  categoryId?: string;
  first: boolean;
  last: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function run(action: () => Promise<{ error?: string }>) {
    setPending(true);
    setError("");
    const result = await action();
    setPending(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    router.refresh();
    return true;
  }

  return (
    <div className="admin-row-actions">
      <button
        type="button"
        className="btn btn-line"
        disabled={pending || first}
        onClick={() => run(() => moveProduct(id, "up", categoryId))}
      >
        Up
      </button>
      <button
        type="button"
        className="btn btn-line"
        disabled={pending || last}
        onClick={() => run(() => moveProduct(id, "down", categoryId))}
      >
        Down
      </button>
      <a className="btn btn-line" href={`/admin/products/${id}`}>
        Edit
      </a>
      <button type="button" className="btn btn-line" disabled={pending} onClick={() => setConfirmDelete(true)}>
        Delete
      </button>
      {error ? <p className="form-error">{error}</p> : null}
      <AdminDialog
        open={confirmDelete}
        title="Delete product"
        tone="danger"
        confirmLabel="Delete"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          const ok = await run(() => deleteProduct(id));
          if (ok) setConfirmDelete(false);
        }}
      >
        <p>
          Delete <strong>{name}</strong>? This cannot be undone.
        </p>
      </AdminDialog>
    </div>
  );
}

export function InquiryRowActions({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="admin-row-actions">
      <a className="btn btn-line" href={`/admin/inquiries/${id}`}>
        Edit
      </a>
      <button type="button" className="btn btn-line" disabled={pending} onClick={() => setConfirmDelete(true)}>
        Delete
      </button>
      {error ? <p className="form-error">{error}</p> : null}
      <AdminDialog
        open={confirmDelete}
        title="Delete order"
        tone="danger"
        confirmLabel="Delete"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setPending(true);
          setError("");
          const result = await deleteInquiry(id);
          setPending(false);
          if (result.error) {
            setError(result.error);
            return;
          }
          setConfirmDelete(false);
          router.refresh();
        }}
      >
        <p>
          Delete <strong>{label}</strong>? This cannot be undone.
        </p>
      </AdminDialog>
    </div>
  );
}
