import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Page not found | Shree Shayam Collection" },
  description: "This page could not be found on the Shree Shayam Collection website. Return home or browse the shop.",
};

export default function NotFound() {
  return (
    <section className="section error-page" aria-labelledby="err-title">
      <p className="eyebrow">404</p>
      <h1 id="err-title">This page is not on our site</h1>
      <p className="lede">The address may be mistyped, or the page may have moved. You can go back to the home page or browse the shop.</p>
      <div className="hero-actions">
        <Link className="btn btn-solid" href="/">
          Home
        </Link>
        <Link className="btn btn-line" href="/shop">
          Shop the collection
        </Link>
      </div>
    </section>
  );
}
