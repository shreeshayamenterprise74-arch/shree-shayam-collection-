import Link from "next/link";
import { listInquiries, requireAdmin, requireSession, visitStats } from "@/lib/admin";
import { priceLabel, when } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  await requireSession();
  const [, stats, inquiries] = await Promise.all([requireAdmin(), visitStats(), listInquiries()]);
  const recent = inquiries.slice(0, 6);
  return (
    <>
      <h1>Today</h1>
      <section className="admin-stats">
        <article className="admin-card">
          <span>Visits today</span>
          <strong>{stats.viewsToday}</strong>
        </article>
        <article className="admin-card">
          <span>Visits, 7 days</span>
          <strong>{stats.views7}</strong>
        </article>
        <article className="admin-card">
          <span>WhatsApp, 7 days</span>
          <strong>{stats.whatsapp7}</strong>
        </article>
        <article className="admin-card">
          <span>New orders</span>
          <strong>{stats.newCount}</strong>
        </article>
        <article className="admin-card">
          <span>Sales</span>
          <strong>{priceLabel(stats.salesAmount)}</strong>
          <em>{stats.salesCount} marked sold</em>
        </article>
      </section>
      <section className="admin-card">
        <header className="admin-head-row">
          <h2>Latest orders</h2>
          <Link href="/admin/inquiries">All orders</Link>
        </header>
        {recent.length ? (
          <table className="admin-table">
            <tbody>
              {recent.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td data-label="When">{when(inquiry.createdAt)}</td>
                  <td className="admin-table-title">
                    <Link href={`/admin/inquiries/${inquiry.id}`}>{inquiry.productName || inquiry.kind}</Link>
                  </td>
                  <td className={`status status-${inquiry.status}`} data-label="Status">
                    {inquiry.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No orders yet.</p>
        )}
      </section>
    </>
  );
}
