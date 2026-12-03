import Link from "next/link";
import { projectSqlUrl } from "@/lib/admin";

const FILES = [
  "20261203120000_tables.sql",
  "20261203120100_functions.sql",
  "20261203120200_access.sql",
  "20261203120300_storage.sql",
  "20261203120400_seed.sql",
];

export function SchemaNeeded() {
  return (
    <section className="admin-auth">
      <h1>Create the shop tables</h1>
      <p>Open the SQL editor and run these files in order. Each file is safe to run again.</p>
      <ol className="admin-steps">
        <li>
          Open the{" "}
          <a href={projectSqlUrl()} target="_blank" rel="noopener">
            Supabase SQL editor
          </a>
          .
        </li>
        {FILES.map((file) => (
          <li key={file}>
            Run <code>supabase/migrations/{file}</code>
          </li>
        ))}
        <li>
          Then <Link href="/admin/setup">create the admin account</Link>.
        </li>
      </ol>
    </section>
  );
}
