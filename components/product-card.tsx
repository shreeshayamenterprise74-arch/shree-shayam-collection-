"use client";

import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { priceLabel } from "@/lib/format";
import { enquireText, waUrl } from "@/lib/site";
import { recordInquiry } from "@/lib/track";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  async function enquire() {
    const text = enquireText(product, "To confirm", 1, "");
    await recordInquiry({
      kind: "product",
      message: text,
      productId: product.dbId,
      productSlug: product.id,
      productName: product.name,
      categoryName: product.cat,
      size: "To confirm",
      qty: 1,
    });
    window.open(waUrl(text), "_blank", "noopener");
  }

  return (
    <article className="product-card reveal" data-cat={product.cat} data-name={product.name}>
      <Link className="ph-link" href={`/product/${product.id}`}>
        <figure className="ph">
          <ProductImage
            product={product}
            alt={`${product.name}.`}
            sizes="(max-width:719px) 50vw, (max-width:1023px) 30vw, 22vw"
          />
        </figure>
      </Link>
      <p className="eyebrow">{product.cat}</p>
      <h3>
        <Link href={`/product/${product.id}`}>{product.name}</Link>
      </h3>
      <p className="price-line">{priceLabel(product.price)}</p>
      <div className="card-actions">
        <button type="button" className="btn btn-solid" data-track="whatsapp" onClick={enquire}>
          Enquire on WhatsApp
        </button>
        <Link className="btn btn-line" href={`/product/${product.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}
