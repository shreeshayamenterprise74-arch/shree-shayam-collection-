import { unstable_cache } from "next/cache";
import { cache } from "react";
import { CATS, FEATURED, PRODUCTS } from "@/lib/catalog";
import { money } from "@/lib/format";
import photoProducts from "@/lib/photo-products.json";
import { isMissingSchema } from "@/lib/supabase/errors";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category, Product } from "@/lib/types";

const PHOTO_CATEGORY_IMAGES: Record<string, string> = {
  "ladies-suits": "linen-suit-001",
  sarees: "chanderi-silk-001",
  "mens-wear": "mens-sweatshirt-001",
};


type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  image_key: string;
  image_url: string | null;
  active: boolean;
  sort_order: number;
};

type ImageRow = { image_url: string; sort_order: number };
type CategoryJoin = { slug: string; name: string; active: boolean };

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  price: number | string | null;
  sizes: string[] | null;
  image_key: string;
  featured: boolean;
  active: boolean;
  sort_order: number;
  categories: CategoryJoin | CategoryJoin[] | null;
  product_images: ImageRow[] | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function fromCatalog(): { categories: Category[]; products: Product[] } {
  const featured = new Set(FEATURED.map((product) => product.id));
  const categories = CATS.map((category) => ({
    id: category.slug,
    dbId: null,
    name: category.name,
    img: category.img,
    imageUrl: null,
    blurb: category.blurb,
    active: true,
  }));
  const products = PRODUCTS.map((product) => ({
    id: product.id,
    dbId: null,
    name: product.name,
    cat: product.cat,
    catSlug: CATS.find((category) => category.name === product.cat)?.slug ?? "",
    img: product.img,
    imageUrl: null,
    gallery: [],
    sizes: product.sizes,
    blurb: product.blurb,
    price: null,
    featured: featured.has(product.id),
    active: true,
  }));
  return { categories, products };
}

function mapDatabase(categories: CategoryRow[], products: ProductRow[]) {
  const mappedCategories: Category[] = categories
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    .map((category) => ({
      id: category.slug,
      dbId: category.id,
      name: category.name,
      img: category.image_key,
      imageUrl: category.image_url,
      blurb: category.blurb,
      active: category.active,
    }));

  const mappedProducts: Product[] = products
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    .map((product) => {
      const category = one(product.categories);
      const gallery = (product.product_images ?? [])
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => image.image_url);
      return {
        id: product.slug,
        dbId: product.id,
        name: product.name,
        cat: category?.name ?? "",
        catSlug: category?.slug ?? "",
        img: product.image_key,
        imageUrl: gallery[0] ?? null,
        gallery,
        sizes: product.sizes?.length ? product.sizes : ["To confirm"],
        blurb: product.blurb,
        price: money(product.price),
        featured: product.featured,
        active: product.active && (category?.active ?? false),
      };
    });

  return { categories: mappedCategories, products: mappedProducts };
}

async function load(): Promise<{ categories: Category[]; products: Product[] }> {
  const supabase = createPublicClient();
  if (!supabase) return fromCatalog();
  const [categories, products] = await Promise.all([
    supabase.from("categories").select("id, slug, name, blurb, image_key, image_url, active, sort_order"),
    supabase
      .from("products")
      .select(
        "id, slug, name, blurb, price, sizes, image_key, featured, active, sort_order, category_id, categories(slug, name, active), product_images(image_url, sort_order)",
      ),
  ]);
  if (categories.error || products.error) {
    if (isMissingSchema(categories.error) || isMissingSchema(products.error)) return fromCatalog();
    throw new Error(categories.error?.message || products.error?.message || "Could not load the shop.");
  }
  return mapDatabase((categories.data ?? []) as CategoryRow[], (products.data ?? []) as unknown as ProductRow[]);
}

const loadCached = unstable_cache(load, ["shop-catalog"], { revalidate: 60, tags: ["catalog"] });

function withShopPhotos(categories: Category[], products: Product[]) {
  const names = new Map(categories.map((category) => [category.id, category.name]));
  const have = new Set(products.map((product) => product.id));
  const extras: Product[] = photoProducts
    .filter((photo) => names.has(photo.cat) && !have.has(photo.id))
    .map((photo) => ({
      id: photo.id,
      dbId: null,
      name: photo.name,
      cat: names.get(photo.cat) ?? "",
      catSlug: photo.cat,
      img: photo.key,
      imageUrl: null,
      gallery: [],
      sizes: photo.sizes,
      blurb: photo.blurb,
      price: null,
      featured: photo.featured,
      active: true,
    }));
  return {
    categories: categories.map((category) => {
      const img = PHOTO_CATEGORY_IMAGES[category.id];
      return img ? { ...category, img, imageUrl: null } : category;
    }),
    products: [...extras, ...products],
  };
}

export const getCatalog = cache(async function getCatalog() {
  let all: { categories: Category[]; products: Product[] };
  try {
    all = await loadCached();
  } catch (error) {
    console.error(error);
    all = fromCatalog();
  }
  const categories = all.categories.filter((category) => category.active);
  const slugs = new Set(categories.map((category) => category.id));
  const products = all.products.filter((product) => product.active && slugs.has(product.catSlug));
  return withShopPhotos(categories, products.filter((product) => slugs.has(product.catSlug)));
});
