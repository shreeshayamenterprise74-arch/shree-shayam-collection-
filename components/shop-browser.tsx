"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { categoryByQuery } from "@/lib/shop-shared";
import type { Category, Product } from "@/lib/types";

export function ShopBrowser({ categories, products }: { categories: Category[]; products: Product[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const fromUrl = categoryByQuery(categories, params.get("category"))?.name ?? "All";
  const [filter, setFilter] = useState(fromUrl);

  useEffect(() => {
    setFilter(fromUrl);
  }, [fromUrl]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const okCat = filter === "All" || product.cat === filter;
      const okQ = !q || `${product.name} ${product.cat}`.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [filter, products, query]);

  function choose(name: string) {
    setFilter(name);
    const category = categories.find((item) => item.name === name);
    const url = category ? `/shop?category=${encodeURIComponent(category.id)}` : "/shop";
    window.history.replaceState(null, "", url);
  }

  const countText = visible.length
    ? `${visible.length} piece${visible.length === 1 ? "" : "s"}`
    : "No pieces match that search. Try another word, or browse All.";

  return (
    <section className="section shop" aria-label="Product list">
      <div className="shop-tools reveal">
        <div className="filters" id="filters" role="tablist" aria-label="Filter by category">
          <button type="button" className={`filter-chip${filter === "All" ? " is-on" : ""}`} onClick={() => choose("All")}>
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`filter-chip${filter === category.name ? " is-on" : ""}`}
              onClick={() => choose(category.name)}
            >
              {category.name}
            </button>
          ))}
        </div>
        <label className="search-label">
          <span className="visually-hidden">Search products</span>
          <input
            type="search"
            id="shop-search"
            placeholder="Search suits, sarees, shoes…"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <p className="shop-count" id="shop-count">
        {countText}
      </p>
      <div className="product-grid" id="product-grid">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
