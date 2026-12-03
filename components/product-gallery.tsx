"use client";

import { useState } from "react";
import { Picture } from "@/components/picture";
import type { Product } from "@/lib/types";

export function ProductGallery({ product }: { product: Product }) {
  const urls = product.gallery.length ? product.gallery : product.imageUrl ? [product.imageUrl] : [];
  const [index, setIndex] = useState(0);
  const alt = `${product.name}.`;

  return (
    <div className="pdp-gallery">
      <figure className="pdp-photo reveal">
        {urls.length ? (
          <img src={urls[index]} alt={alt} loading="eager" decoding="async" />
        ) : (
          <Picture name={product.img || "suits"} alt={alt} sizes="(max-width:719px) 100vw, 46vw" loading="eager" />
        )}
      </figure>
      {urls.length > 1 ? (
        <div className="thumb-row">
          {urls.map((url, imageIndex) => (
            <button
              key={url}
              type="button"
              className={imageIndex === index ? "is-on" : undefined}
              aria-label={`Photo ${imageIndex + 1}`}
              onClick={() => setIndex(imageIndex)}
            >
              <img src={url} alt="" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
