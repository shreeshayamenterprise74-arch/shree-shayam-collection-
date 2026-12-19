"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ProductRowActions } from "@/components/admin/row-actions";
import { priceLabel } from "@/lib/format";
import type { ProductListItem } from "@/lib/admin";

export function ProductList({
  products,
  categories,
}: {
  products: ProductListItem[];
  categories: { id: string; name: string }[];
}) {
  const [categoryId, setCategoryId] = useState("all");
  const visible = useMemo(
    () => (categoryId === "all" ? products : products.filter((product) => product.categoryId === categoryId)),
    [categoryId, products],
  );

  return (
    <>
      <div className="admin-filters">
        <label className="field">
          <span className="field-label">Category</span>
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <p className="admin-filter-count">
          {visible.length} {visible.length === 1 ? "product" : "products"}
        </p>
      </div>
      <div className="admin-card">
        {visible.length ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Order</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((product, index) => (
                <tr key={product.id}>
                  <td className="admin-table-title">
                    <Link href={`/admin/products/${product.id}`}>{product.name}</Link>
                    {product.featured ? <span className="tag">Home</span> : null}
                  </td>
                  <td data-label="Category">{product.category}</td>
                  <td data-label="Price">{priceLabel(product.price)}</td>
                  <td data-label="Status">{product.active ? "On the shop" : "Hidden"}</td>
                  <td className="admin-table-actions">
                    <ProductRowActions
                      id={product.id}
                      name={product.name}
                      categoryId={categoryId === "all" ? undefined : product.categoryId}
                      first={index === 0}
                      last={index === visible.length - 1}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>{products.length ? "No products in this category." : "No products yet."}</p>
        )}
      </div>
    </>
  );
}
