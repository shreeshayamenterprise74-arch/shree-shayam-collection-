import { Picture } from "@/components/picture";
import type { Product } from "@/lib/types";

export function ProductImage({
  product,
  alt,
  sizes,
  loading = "lazy",
}: {
  product: Product;
  alt: string;
  sizes: string;
  loading?: "lazy" | "eager";
}) {
  const src = product.gallery[0] || product.imageUrl;
  if (src) {
    return <img src={src} alt={alt} sizes={sizes} loading={loading} decoding="async" />;
  }
  return <Picture name={product.img || "suits"} alt={alt} sizes={sizes} loading={loading} />;
}
