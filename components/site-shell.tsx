"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { VisitTracker } from "@/components/visit-tracker";
import { GREETING, GREETING_TEXT, STORE } from "@/lib/site";
import { recordInquiry } from "@/lib/track";

const NAV = [
  { key: "home", href: "/", label: "Home" },
  { key: "shop", href: "/shop", label: "Shop" },
  { key: "about", href: "/about", label: "About Us" },
  { key: "contact", href: "/contact", label: "Contact Us" },
];

function navKey(path: string) {
  if (path === "/shop" || path.startsWith("/product/")) return "shop";
  if (path === "/about") return "about";
  if (path === "/contact") return "contact";
  if (path === "/") return "home";
  return "";
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const active = navKey(pathname);
  const [navOpen, setNavOpen] = useState(false);
  const [year, setYear] = useState(2026);
  const navCloseRef = useRef<HTMLButtonElement>(null);
  const navOpenRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-nav-open", navOpen);
  }, [navOpen]);

  useEffect(() => {
    if (navOpen) navCloseRef.current?.focus();
  }, [navOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (navOpen) {
        setNavOpen(false);
        navOpenRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navOpen]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) document.documentElement.classList.add("anim-failsafe");
    const root = document.getElementById("main");
    if (!root) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    const watch = () => {
      root.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
        if (reduce) el.classList.add("is-in");
        else io.observe(el);
      });
    };
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  if (pathname.startsWith("/admin")) return children;

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header id="site-header">
        <Link className="brand" href="/">
          <img className="brand-mark" src="/img/mark-256.png?v=2" width={44} height={44} alt="" />
          <span className="brand-text">
            <span className="brand-name">{STORE.shortName}</span>
            <span className="brand-sub">Collection · Jind</span>
          </span>
        </Link>
        <nav className="desk-nav" aria-label="Primary">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} className={item.key === active ? "is-on" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <a
            className="btn btn-wa header-wa"
            href={GREETING}
            target="_blank"
            rel="noopener"
            data-track="whatsapp"
            onClick={() => {
              void recordInquiry({ kind: "general", message: GREETING_TEXT });
            }}
          >
            WhatsApp
          </a>
          <button
            type="button"
            className="icon-btn nav-open-btn"
            id="nav-open"
            ref={navOpenRef}
            aria-expanded={navOpen}
            aria-controls="nav-drawer"
            aria-label="Open menu"
            onClick={() => setNavOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      <div id="nav-backdrop" className="scrim" hidden={!navOpen} onClick={() => setNavOpen(false)} />
      <div
        id="nav-drawer"
        className="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nav-drawer-title"
        hidden={!navOpen}
      >
        <div className="nav-drawer-bar">
          <p id="nav-drawer-title" className="nav-drawer-title">
            Menu
          </p>
          <button
            type="button"
            className="close-btn"
            id="nav-close"
            ref={navCloseRef}
            onClick={() => {
              setNavOpen(false);
              navOpenRef.current?.focus();
            }}
          >
            Close
          </button>
        </div>
        <nav className="nav-drawer-links" aria-label="Mobile">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={item.key === active ? "is-on" : undefined}
              onClick={() => setNavOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <a
          className="btn btn-solid"
          href={GREETING}
          target="_blank"
          rel="noopener"
          data-track="whatsapp"
          onClick={() => {
            void recordInquiry({ kind: "general", message: GREETING_TEXT });
          }}
        >
          Enquire on WhatsApp
        </a>
      </div>

      <VisitTracker />
      <main id="main">{children}</main>

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/">
          <img className="brand-mark" src="/img/mark-256.png?v=2" width={40} height={40} alt="" />
          <span className="brand-text">
            <span className="brand-name">{STORE.shortName}</span>
            <span className="brand-sub">Collection · Jind</span>
          </span>
        </Link>
        <nav className="footer-nav" aria-label="Footer">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} className={item.key === active ? "is-on" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <p className="footer-meta">
          {STORE.addressInline} · Open daily {STORE.hours}
        </p>
        <p className="footer-copy">© {year} {STORE.name}</p>
      </footer>
    </>
  );
}
