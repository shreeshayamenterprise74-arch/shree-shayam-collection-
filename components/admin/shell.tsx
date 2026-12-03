"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { signOut } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "Today" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/inquiries", label: "Orders" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(false);
  const shown = wide || open;

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open || wide) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, wide]);

  return (
    <div className={open ? "admin is-open" : "admin"}>
      <header className="admin-bar">
        <button
          type="button"
          className="admin-menu"
          aria-expanded={open}
          aria-controls="admin-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="visually-hidden">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden="true" />
        </button>
        <strong>Admin</strong>
      </header>
      <button type="button" className="admin-backdrop" aria-label="Close menu" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} />
      <aside id="admin-drawer" className="admin-drawer" aria-hidden={shown ? undefined : true}>
        <p className="admin-drawer-title">Admin</p>
        <nav aria-label="Admin">
          {LINKS.map((link) => {
            const on = link.href === "/admin" ? path === "/admin" : path.startsWith(link.href);
            return (
              <Link key={link.href} href={link.href} className={on ? "is-on" : undefined} tabIndex={shown ? undefined : -1}>
                {link.label}
              </Link>
            );
          })}
          <Link href="/" target="_blank" tabIndex={shown ? undefined : -1}>
            Shop
          </Link>
        </nav>
        <form action={signOut}>
          <button type="submit" tabIndex={shown ? undefined : -1}>
            Sign out
          </button>
        </form>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
