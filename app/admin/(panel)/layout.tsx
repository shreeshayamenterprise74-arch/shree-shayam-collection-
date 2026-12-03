import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SchemaNeeded } from "@/components/admin/schema-needed";
import { AdminShell } from "@/components/admin/shell";
import { adminUser } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { user, isAdmin, ready } = await adminUser();
  if (!ready) return <SchemaNeeded />;
  if (!user || !isAdmin) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
