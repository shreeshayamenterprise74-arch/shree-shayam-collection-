"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createInquiry } from "@/app/admin/actions";

export function InquiryCreate() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const result = await createInquiry(new FormData(event.currentTarget));
    setPending(false);
    if (result.error || !result.id) {
      setError(result.error || "Could not save the order.");
      return;
    }
    router.push(`/admin/inquiries/${result.id}`);
    router.refresh();
  }

  return (
    <form className="admin-card" onSubmit={onSubmit}>
      <label className="field">
        <span className="field-label">Order type</span>
        <select name="kind" defaultValue="general">
          <option value="general">General</option>
          <option value="product">Product</option>
          <option value="cart">Cart</option>
        </select>
      </label>
      <label className="field">
        <span className="field-label">Customer name</span>
        <input name="customerName" maxLength={80} />
      </label>
      <label className="field">
        <span className="field-label">Customer phone</span>
        <input name="customerPhone" maxLength={30} />
      </label>
      <label className="field">
        <span className="field-label">Product or about</span>
        <input name="productName" maxLength={160} />
      </label>
      <label className="field">
        <span className="field-label">Note</span>
        <textarea name="note" rows={3} maxLength={400} />
      </label>
      <label className="field">
        <span className="field-label">Order details</span>
        <textarea name="message" rows={5} maxLength={4000} placeholder="What the customer asked for" />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="btn btn-solid" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save order"}
      </button>
    </form>
  );
}
