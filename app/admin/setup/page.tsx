import Link from "next/link";
import { redirect } from "next/navigation";
import { SchemaNeeded } from "@/components/admin/schema-needed";
import { SetupForm } from "@/components/admin/setup-form";
import { adminUser, schemaReady } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  if (!(await schemaReady())) return <SchemaNeeded />;
  const { isAdmin } = await adminUser();
  if (isAdmin) redirect("/admin");
  return (
    <section className="admin-auth">
      <p className="eyebrow">Shop admin</p>
      <h1>Create the admin account</h1>
      <p>The first account becomes the only admin. Do this as soon as the database is ready.</p>
      <SetupForm />
      <p>
        Already created it? <Link href="/admin/login">Sign in</Link>.
      </p>
    </section>
  );
}
