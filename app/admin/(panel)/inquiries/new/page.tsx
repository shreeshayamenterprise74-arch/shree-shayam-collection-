import { InquiryCreate } from "@/components/admin/inquiry-create";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function NewInquiryPage() {
  await requireAdmin();
  return (
    <>
      <header className="admin-head">
        <h1>New order</h1>
      </header>
      <InquiryCreate />
    </>
  );
}
