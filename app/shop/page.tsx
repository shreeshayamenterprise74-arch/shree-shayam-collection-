import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop-browser";
import { getCatalog } from "@/lib/shop";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "Shop | Shree Shayam Collection, Jind" },
  description:
    "Browse ladies suits, sarees, lehengas, kids wear, men’s wear, footwear and bangles at Shree Shayam Collection, Jind. Ask the price or send an order on WhatsApp. There is no online payment.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const { categories, products } = await getCatalog();
  return (
    <>
      <section className="section page-intro" aria-labelledby="shop-title">
        <p className="eyebrow">The shop</p>
        <h1 id="shop-title">Ask about a piece, or send an order</h1>
        <p className="lede">
          Every enquiry and cart order is sent on WhatsApp. There is no online payment — we will confirm availability, size and price with you first.
        </p>
      </section>
      <Suspense fallback={<p className="section shop-count">Loading the shop…</p>}>
        <ShopBrowser categories={categories} products={products} />
      </Suspense>
    </>
  );
}
