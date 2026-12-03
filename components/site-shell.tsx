"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useCart } from "@/components/cart-provider";
import { VisitTracker } from "@/components/visit-tracker";
import { GREETING, GREETING_TEXT, STORE, orderMessage, waUrl } from "@/lib/site";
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
  const cart = useCart();
  const [navOpen, setNavOpen] = useState(false);
  const [year, setYear] = useState(2026);
  const [error, setError] = useState("");
  const navCloseRef = useRef<HTMLButtonElement>(null);
  const navOpenRef = useRef<HTMLButtonElement>(null);
  const cartCloseRef = useRef<HTMLButtonElement>(null);
  const cartOpenRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const setCartOpen = cart.setOpen;
  useEffect(() => {
    setNavOpen(false);
    setCartOpen(false);
  }, [pathname, setCartOpen]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-nav-open", navOpen);
    document.documentElement.classList.toggle("is-cart-open", cart.open);
  }, [navOpen, cart.open]);

  useEffect(() => {
    if (navOpen) navCloseRef.current?.focus();
  }, [navOpen]);

  useEffect(() => {
    if (cart.open) cartCloseRef.current?.focus();
  }, [cart.open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (cart.open) {
        cart.setOpen(false);
        cartOpenRef.current?.focus();
        return;
      }
      if (navOpen) {
        setNavOpen(false);
        navOpenRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [cart, navOpen]);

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

  async function submitOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (!cart.items.length) {
      setError("Add at least one item before sending the order.");
      return;
    }
    if (!name) {
      setError("Please enter your name.");
      return;
    }
    if (!phone) {
      setError("Please enter your phone number.");
      return;
    }
    setError("");
    const text = orderMessage(cart.items, {
      name,
      phone,
      address: String(data.get("address") || "").trim(),
      city: String(data.get("city") || "").trim(),
      note: String(data.get("note") || "").trim(),
    });
    await recordInquiry({
      kind: "cart",
      message: text,
      customerName: name,
      customerPhone: phone,
      note: String(data.get("note") || "").trim(),
      items: cart.items.map((item) => ({
        name: item.name,
        category: item.cat,
        size: item.size,
        colour: item.colour,
        qty: item.qty,
        slug: item.id,
      })),
    });
    window.open(waUrl(text), "_blank", "noopener");
  }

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
            className="icon-btn"
            id="cart-open"
            ref={cartOpenRef}
            aria-haspopup="dialog"
            aria-controls="cart-drawer"
            aria-label="Open cart"
            onClick={() => cart.setOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6 7h15l-1.5 9h-13z" />
              <path d="M6 7 5 3H2" />
              <circle cx="9" cy="20" r="1.3" />
              <circle cx="18" cy="20" r="1.3" />
            </svg>
            <span className="cart-count" hidden={!cart.count}>
              {cart.count}
            </span>
          </button>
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

      <div id="cart-backdrop" className="scrim" hidden={!cart.open} onClick={() => cart.setOpen(false)} />
      <aside
        id="cart-drawer"
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        hidden={!cart.open}
      >
        <div className="cart-bar">
          <h2 id="cart-title">Your cart</h2>
          <button
            type="button"
            className="close-btn"
            id="cart-close"
            ref={cartCloseRef}
            onClick={() => {
              cart.setOpen(false);
              cartOpenRef.current?.focus();
            }}
          >
            Close
          </button>
        </div>
        <div className="cart-scroll">
          <div className="cart-body" id="cart-body">
            {cart.items.length === 0 ? (
              <p className="cart-empty">Your cart is empty. Add a piece from the shop, then send the order on WhatsApp.</p>
            ) : (
              cart.items.map((it, i) => (
                <article className="cart-item" key={`${it.id}-${it.size}-${it.colour}-${i}`}>
                  <Link href={`/product/${it.id}`}>
                    <img src={it.imageSrc || `/img/${it.img || "suits"}-400.webp`} alt="" />
                  </Link>
                  <div>
                    <h3>
                      <Link href={`/product/${it.id}`}>{it.name}</Link>
                    </h3>
                    <p className="meta">
                      {it.cat} · Size {it.size}
                      {it.colour ? ` · ${it.colour}` : ""}
                    </p>
                    <div className="cart-item-tools">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => cart.setQty(i, it.qty - 1)}
                      >
                        −
                      </button>
                      <span>{it.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => cart.setQty(i, it.qty + 1)}
                      >
                        +
                      </button>
                      <button type="button" className="remove" onClick={() => cart.setQty(i, 0)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <div />
                </article>
              ))
            )}
          </div>
          <form className="checkout" id="checkout-form" noValidate hidden={cart.items.length === 0} onSubmit={submitOrder}>
            <h3>Send this order on WhatsApp</h3>
            <p className="checkout-note">We will confirm availability and the total with you. There is no payment on this website.</p>
            <label className="field">
              <span className="field-label">Name</span>
              <input type="text" id="co-name" name="name" required autoComplete="name" maxLength={80} />
            </label>
            <label className="field">
              <span className="field-label">Phone</span>
              <input type="tel" id="co-phone" name="phone" required autoComplete="tel" maxLength={20} inputMode="tel" />
            </label>
            <label className="field">
              <span className="field-label">
                Address <em>(optional)</em>
              </span>
              <input type="text" id="co-address" name="address" autoComplete="street-address" maxLength={160} />
            </label>
            <label className="field">
              <span className="field-label">
                City <em>(optional)</em>
              </span>
              <input type="text" id="co-city" name="city" autoComplete="address-level2" maxLength={60} placeholder="Jind" />
            </label>
            <label className="field">
              <span className="field-label">
                Note <em>(optional)</em>
              </span>
              <textarea
                id="co-note"
                name="note"
                rows={3}
                maxLength={400}
                placeholder="Preferred colour, date you can visit, or anything we should know"
              />
            </label>
            <p className="form-error" id="co-error" hidden={!error}>
              {error}
            </p>
            <button type="submit" className="btn btn-solid btn-block" id="co-send" data-track="whatsapp">
              Send order on WhatsApp
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
