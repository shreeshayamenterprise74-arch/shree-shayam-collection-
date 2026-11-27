"use client";

import Link from "next/link";
import { Picture } from "@/components/picture";
import type { Product } from "@/lib/catalog";
import { enquireText, waUrl } from "@/lib/site";

export function ProductCard({ product }: { product: Product }) {
  function enquire() {
    const text = enquireText(product, "To confirm", 1, "");
    window.open(waUrl(text), "_blank", "noopener");
  }

  return (
    <article className="product-card reveal" data-cat={product.cat} data-name={product.name}>
      <Link className="ph-link" href={`/product/${product.id}`}>
        <figure className="ph">
          <Picture
            name={product.img}
            alt={`${product.name} — category illustration.`}
            sizes="(max-width:719px) 50vw, (max-width:1023px) 30vw, 22vw"
          />
        </figure>
      </Link>
      <p className="eyebrow">{product.cat}</p>
      <h3>
        <Link href={`/product/${product.id}`}>{product.name}</Link>
      </h3>
      <p className="price-line">Ask price on WhatsApp</p>
      <div className="card-actions">
        <button type="button" className="btn btn-solid" onClick={enquire}>
          Enquire on WhatsApp
        </button>
        <Link className="btn btn-line" href={`/product/${product.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
