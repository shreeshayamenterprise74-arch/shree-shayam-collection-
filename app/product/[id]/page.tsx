import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Picture } from "@/components/picture";
import { ProductCard } from "@/components/product-card";
import { ProductDetail } from "@/components/product-detail";
import { PRODUCTS, categoryByName, productById, relatedFor } from "@/lib/catalog";

type Params = { id: string };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const product = productById(id);
  if (!product) return { title: { absolute: "Page not found | Shree Shayam Collection" } };
  return {
    title: { absolute: `${product.name} | Shree Shayam Collection` },
    description: `${product.blurb} Enquire or order on WhatsApp at Shree Shayam Collection, Jind. Prices on request.`,
    alternates: { canonical: `/product/${product.id}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const product = productById(id);
  if (!product) notFound();

  const cat = categoryByName(product.cat);
  const catHref = cat ? `/shop?category=${cat.slug}` : "/shop";
  const related = relatedFor(product);

  return (
    <>
      <section className="section pdp" aria-labelledby="pdp-title">
        <figure className="pdp-photo reveal">
          <Picture
            name={product.img}
            alt={`${product.name} — category illustration.`}
            sizes="(max-width:719px) 100vw, 46vw"
            loading="eager"
          />
        </figure>
        <div className="pdp-body reveal">
          <p className="crumbs">
            <Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <Link href={catHref}>{product.cat}</Link>
          </p>
          <p className="eyebrow">{product.cat}</p>
          <h1 id="pdp-title">{product.name}</h1>
          <p className="price-line">Ask price on WhatsApp</p>
          <p className="pdp-blurb">{product.blurb}</p>
          <ProductDetail product={product} />
        </div>
      </section>
      <section className="section related" aria-labelledby="related-title">
        <div className="section-head reveal">
          <p className="eyebrow">More from the shop</p>
          <h2 id="related-title">You may also like</h2>
        </div>
        <div className="product-grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
