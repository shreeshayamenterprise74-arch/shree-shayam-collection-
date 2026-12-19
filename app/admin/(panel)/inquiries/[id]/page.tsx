import { notFound } from "next/navigation";
import { InquiryEditor } from "@/components/admin/inquiry-editor";
import { getInquiry, requireAdmin, requireSession } from "@/lib/admin";
import { when } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const [, inquiry] = await Promise.all([requireAdmin(), getInquiry(id)]);
  if (!inquiry) notFound();

  return (
    <>
      <header className="admin-head">
        <p className="eyebrow">{when(inquiry.createdAt)}</p>
        <h1>{inquiry.productName || "Order"}</h1>
        <p>
          {inquiry.kind}
          {inquiry.categoryName ? ` · ${inquiry.categoryName}` : ""}
          {inquiry.size ? ` · Size ${inquiry.size}` : ""}
          {inquiry.qty ? ` · Qty ${inquiry.qty}` : ""}
          {inquiry.pagePath ? ` · from ${inquiry.pagePath}` : ""}
        </p>
      </header>
      <article className="admin-card inquiry-message">
        <h2>Message sent to WhatsApp</h2>
        <pre>{inquiry.message}</pre>
        {inquiry.items.length ? (
          <ul className="admin-plain">
            {inquiry.items.map((item, index) => (
              <li key={`${item.slug}-${index}`}>
                {item.qty} × {item.name}
                {item.size ? ` · ${item.size}` : ""}
                {item.colour ? ` · ${item.colour}` : ""}
              </li>
            ))}
          </ul>
        ) : null}
        {inquiry.note ? <p>Customer note: {inquiry.note}</p> : null}
      </article>
      <InquiryEditor inquiry={inquiry} />
    </>
  );
}
