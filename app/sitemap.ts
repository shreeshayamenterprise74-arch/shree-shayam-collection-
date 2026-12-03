import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/shop";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  const now = new Date();
  const paths = ["/", "/shop", "/about", "/contact", ...products.map((product) => `/product/${product.id}`)];
  return paths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));
}
