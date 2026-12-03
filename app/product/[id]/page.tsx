import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductDetail } from "@/components/product-detail";
import { ProductGallery } from "@/components/product-gallery";
import { getCatalog } from "@/lib/shop";
import { productBySlug, relatedProducts } from "@/lib/shop-shared";

export const revalidate = 60;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((product) => ({ id: product.id }));
}

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const { products } = await getCatalog();
  const product = productBySlug(products, id);
  if (!product) return { title: { absolute: "Page not found | Shree Shayam Collection" } };
  return {
    title: { absolute: `${product.name} | Shree Shayam Collection` },
    description: `${product.blurb} Enquire or order on WhatsApp at Shree Shayam Collection, Jind.`,
    alternates: { canonical: `/product/${product.id}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const { products } = await getCatalog();
  const product = productBySlug(products, id);
  if (!product) notFound();

  const catHref = product.catSlug ? `/shop?category=${product.catSlug}` : "/shop";
  const related = relatedProducts(product, products);

  return (
    <>
      <section className="section pdp" aria-labelledby="pdp-title">
        <ProductGallery product={product} />
        <div className="pdp-body reveal">
          <p className="crumbs">
            <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <Link href={catHref}>{product.cat}</Link>
          </p>
          <p className="eyebrow">{product.cat}</p>
          <h1 id="pdp-title">{product.name}</h1>
          <p className="pdp-blurb">{product.blurb}</p>
          <ProductDetail product={product} />
        </div>
      </section>
      {related.length ? (
        <section className="section related" aria-labelledby="related-title">
          <div className="section-head reveal">
            <p className="eyebrow">More from the shop</p>
            <h2 id="related-title">You may also like</h2>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
