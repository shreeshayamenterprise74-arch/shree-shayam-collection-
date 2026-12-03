import type { Category, Product } from "@/lib/types";

export function productBySlug(products: Product[], slug: string) {
  return products.find((product) => product.id === slug) ?? null;
}

export function relatedProducts(product: Product, products: Product[]) {
  const same = products.filter((item) => item.cat === product.cat && item.id !== product.id);
  const sameIds = new Set(same.map((item) => item.id));
  const featured = products.filter((item) => item.featured && item.id !== product.id && !sameIds.has(item.id));
  return [...same, ...featured].slice(0, 3);
}

export function categoryByQuery(categories: Category[], query: string | null | undefined) {
  if (!query) return null;
  const value = query.trim().toLowerCase();
  return categories.find((category) => category.id === value || category.name.toLowerCase() === value) ?? null;
}
