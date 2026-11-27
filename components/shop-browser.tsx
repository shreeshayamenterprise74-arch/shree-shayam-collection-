"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { CATS, PRODUCTS, categoryByQuery } from "@/lib/catalog";

export function ShopBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filter = categoryByQuery(params.get("category"))?.name ?? "All";

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const okCat = filter === "All" || p.cat === filter;
      const okQ = !q || `${p.name} ${p.cat}`.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [filter, query]);

  function setFilter(name: string) {
    const cat = CATS.find((c) => c.name === name);
    router.replace(cat ? `/shop?category=${encodeURIComponent(cat.slug)}` : "/shop", { scroll: false });
  }

  const countText = visible.length
    ? `${visible.length} piece${visible.length === 1 ? "" : "s"} · prices on request`
    : "No pieces match that search. Try another word, or browse All.";

  return (
    <section className="section shop" aria-label="Product list">
      <div className="shop-tools reveal">
        <div className="filters" id="filters" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            className={`filter-chip${filter === "All" ? " is-on" : ""}`}
            onClick={() => setFilter("All")}
          >
            All
          </button>
          {CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`filter-chip${filter === c.name ? " is-on" : ""}`}
              onClick={() => setFilter(c.name)}
            >
              {c.name}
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
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p className="shop-count" id="shop-count">
        {countText}
      </p>
      <div className="product-grid" id="product-grid">
        {visible.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
