import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { SchemaNeeded } from "@/components/admin/schema-needed";
import { adminUser, schemaReady } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!(await schemaReady())) return <SchemaNeeded />;
  const { isAdmin } = await adminUser();
  if (isAdmin) redirect("/admin");
  return (
    <section className="admin-auth">
      <p className="eyebrow">Shop admin</p>
      <h1>Sign in</h1>
      <LoginForm />
      <p>
        First time here? <Link href="/admin/setup">Create the admin account</Link>.
      </p>
    </section>
  );
}
