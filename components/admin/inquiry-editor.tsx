"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { deleteInquiry, updateInquiry } from "@/app/admin/actions";
import { AdminDialog } from "@/components/admin/dialog";
import type { Inquiry } from "@/lib/types";

const STATUSES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "sold", label: "Sold" },
  { id: "lost", label: "Lost" },
] as const;

export function InquiryEditor({ inquiry }: { inquiry: Inquiry }) {
  const router = useRouter();
  const pendingForm = useRef<FormData | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(formData: FormData) {
    setPending(true);
    setError("");
    const result = await updateInquiry(formData);
    setPending(false);
    setConfirmSave(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSaved(true);
    router.refresh();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pendingForm.current = new FormData(event.currentTarget);
    setConfirmSave(true);
  }

  async function onDelete() {
    setPending(true);
    const result = await deleteInquiry(inquiry.id);
    setPending(false);
    if (result.error) {
      setError(result.error);
      setConfirmDelete(false);
      return;
    }
    router.push("/admin/inquiries");
    router.refresh();
  }

  return (
    <form className="admin-card" onSubmit={onSubmit}>
      <input type="hidden" name="id" value={inquiry.id} />
      <label className="field">
        <span className="field-label">Order type</span>
        <select name="kind" defaultValue={inquiry.kind}>
          <option value="general">General</option>
          <option value="product">Product</option>
          {inquiry.kind === "cart" ? <option value="cart">Cart</option> : null}
        </select>
      </label>
      <label className="field">
        <span className="field-label">Status</span>
        <select name="status" defaultValue={inquiry.status}>
          {STATUSES.map((status) => (
            <option key={status.id} value={status.id}>
              {status.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field-label">Product or about</span>
        <input name="productName" maxLength={160} defaultValue={inquiry.productName ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Category</span>
        <input name="categoryName" maxLength={80} defaultValue={inquiry.categoryName ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Size</span>
        <input name="size" maxLength={40} defaultValue={inquiry.size ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Colour / design</span>
        <input name="colour" maxLength={80} defaultValue={inquiry.colour ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Quantity</span>
        <input name="qty" type="number" min="1" max="20" defaultValue={inquiry.qty ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">
          Sale amount in rupees <em>(fill this in when the WhatsApp order is confirmed)</em>
        </span>
        <input name="saleAmount" type="number" min="0" step="1" defaultValue={inquiry.saleAmount ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Customer name</span>
        <input name="customerName" maxLength={80} defaultValue={inquiry.customerName ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Customer phone</span>
        <input name="customerPhone" maxLength={30} defaultValue={inquiry.customerPhone ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Customer note</span>
        <textarea name="note" rows={3} maxLength={400} defaultValue={inquiry.note ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Order details</span>
        <textarea name="message" rows={6} maxLength={4000} required defaultValue={inquiry.message} />
      </label>
      <label className="field">
        <span className="field-label">Staff note</span>
        <textarea name="adminNote" rows={3} defaultValue={inquiry.adminNote ?? ""} />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="admin-actions">
        <button className="btn btn-solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Update order"}
        </button>
        <button className="btn btn-line" type="button" disabled={pending} onClick={() => setConfirmDelete(true)}>
          Delete order
        </button>
      </div>
      <AdminDialog
        open={confirmSave}
        title="Update order"
        confirmLabel="Update"
        pending={pending}
        onCancel={() => setConfirmSave(false)}
        onConfirm={() => {
          if (pendingForm.current) void save(pendingForm.current);
        }}
      >
        <p>Save the changes to this order?</p>
      </AdminDialog>
      <AdminDialog
        open={saved}
        title="Order updated"
        tone="success"
        confirmLabel="Done"
        hideCancel
        onCancel={() => setSaved(false)}
        onConfirm={() => setSaved(false)}
      >
        <p>The order details are saved.</p>
      </AdminDialog>
      <AdminDialog
        open={confirmDelete}
        title="Delete order"
        tone="danger"
        confirmLabel="Delete"
        pending={pending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void onDelete()}
      >
        <p>Delete this order? This cannot be undone.</p>
      </AdminDialog>
    </form>
  );
}
