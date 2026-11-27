"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { enquireText, waUrl } from "@/lib/site";
import { useCart } from "@/components/cart-provider";

export function ProductDetail({ product }: { product: Product }) {
  const { add } = useCart();
  const [size, setSize] = useState(product.sizes[0] || "To confirm");
  const [colour, setColour] = useState("");
  const [qty, setQty] = useState(1);

  function fields() {
    let n = qty;
    if (!n || n < 1) n = 1;
    if (n > 20) n = 20;
    return { size: size || "To confirm", qty: n, colour: colour.trim() };
  }

  function enquire() {
    const f = fields();
    window.open(waUrl(enquireText(product, f.size, f.qty, f.colour)), "_blank", "noopener");
  }

  function addToCart() {
    const f = fields();
    add({
      id: product.id,
      name: product.name,
      cat: product.cat,
      img: product.img,
      size: f.size,
      colour: f.colour,
      qty: f.qty,
    });
  }

  return (
    <>
      <div className="field" id="pdp-size-wrap">
        <p className="field-label" id="pdp-size-label">
          Size
        </p>
        <div className="chip-row" id="pdp-sizes" role="group" aria-labelledby="pdp-size-label">
          {product.sizes.map((s) => (
            <button
              key={s}
              type="button"
              className={`size-chip${s === size ? " is-on" : ""}`}
              onClick={() => setSize(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <label className="field">
        <span className="field-label">
          Colour / design preference <em>(optional)</em>
        </span>
        <input
          type="text"
          id="pdp-colour"
          maxLength={80}
          placeholder="e.g. maroon, cream, as in the photo"
          value={colour}
          onChange={(e) => setColour(e.target.value)}
        />
      </label>
      <label className="field qty-field">
        <span className="field-label">Quantity</span>
        <input
          type="number"
          id="pdp-qty"
          min={1}
          max={20}
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
        />
      </label>
      <div className="pdp-actions">
        <button type="button" className="btn btn-solid" onClick={enquire}>
          Enquire on WhatsApp
        </button>
        <button type="button" className="btn btn-line" onClick={addToCart}>
          Add to cart
        </button>
      </div>
    </>
  );
}
