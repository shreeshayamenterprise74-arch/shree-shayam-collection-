import Link from "next/link";
import { InquiryRowActions } from "@/components/admin/row-actions";
import { listInquiries, requireAdmin, requireSession } from "@/lib/admin";
import { priceLabel, when } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function InquiriesPage() {
  await requireSession();
  const [, inquiries] = await Promise.all([requireAdmin(), listInquiries()]);
  return (
    <>
      <header className="admin-head admin-head-row">
        <div>
          <h1>Orders</h1>
        </div>
        <Link className="btn btn-solid" href="/admin/inquiries/new">
          Add order
        </Link>
      </header>
      <div className="admin-card">
        {inquiries.length ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Customer</th>
                <th>About</th>
                <th>Status</th>
                <th>Sale</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td>{when(inquiry.createdAt)}</td>
                  <td>{inquiry.customerName || inquiry.customerPhone || "Not given"}</td>
                  <td>
                    <Link href={`/admin/inquiries/${inquiry.id}`}>{inquiry.productName || inquiry.kind}</Link>
                  </td>
                  <td className={`status status-${inquiry.status}`}>{inquiry.status}</td>
                  <td>{inquiry.saleAmount != null ? priceLabel(inquiry.saleAmount) : "—"}</td>
                  <td>
                    <InquiryRowActions id={inquiry.id} label={inquiry.productName || inquiry.kind} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No orders yet.</p>
        )}
      </div>
    </>
  );
}
