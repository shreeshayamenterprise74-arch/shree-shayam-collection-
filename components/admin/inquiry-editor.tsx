"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { deleteInquiry, updateInquiry } from "@/app/admin/actions";
import type { Inquiry } from "@/lib/types";

const STATUSES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "sold", label: "Sold" },
  { id: "lost", label: "Lost" },
] as const;

export function InquiryEditor({ inquiry }: { inquiry: Inquiry }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const result = await updateInquiry(new FormData(event.currentTarget));
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setMessage("Saved.");
    router.refresh();
  }

  return (
    <form className="admin-card" onSubmit={onSubmit}>
      <input type="hidden" name="id" value={inquiry.id} />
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
        <span className="field-label">
          Sale amount in rupees <em>(fill this in when the WhatsApp order is confirmed)</em>
        </span>
        <input name="saleAmount" type="number" min="0" step="1" defaultValue={inquiry.saleAmount ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Customer name</span>
        <input name="customerName" defaultValue={inquiry.customerName ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Customer phone</span>
        <input name="customerPhone" defaultValue={inquiry.customerPhone ?? ""} />
      </label>
      <label className="field">
        <span className="field-label">Staff note</span>
        <textarea name="adminNote" rows={3} defaultValue={inquiry.adminNote ?? ""} />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      {message ? <p className="form-ok">{message}</p> : null}
      <div className="admin-actions">
        <button className="btn btn-solid" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Update order"}
        </button>
        <button
          className="btn btn-line"
          type="button"
          disabled={pending}
          onClick={async () => {
            if (!confirm("Delete this order?")) return;
            setPending(true);
            const result = await deleteInquiry(inquiry.id);
            setPending(false);
            if (result.error) {
              setError(result.error);
              return;
            }
            router.push("/admin/inquiries");
            router.refresh();
          }}
        >
          Delete order
        </button>
      </div>
    </form>
  );
}
