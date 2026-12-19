import Link from "next/link";
import { listInquiries, requireAdmin } from "@/lib/admin";
import { priceLabel, when } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function InquiriesPage() {
  await requireAdmin();
  const inquiries = await listInquiries();
  return (
    <>
      <header className="admin-head">
        <h1>Orders</h1>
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
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No inquiries yet.</p>
        )}
      </div>
    </>
  );
}
