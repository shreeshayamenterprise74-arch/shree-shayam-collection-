const NOTE =
  "Designs in the store change often. Ask on WhatsApp for the current range, size and price.";

const SIZES_CLOTHING = ["S", "M", "L", "XL", "XXL", "To confirm"];
const SIZES_KIDS = ["1–2 yrs", "3–4 yrs", "5–6 yrs", "7–8 yrs", "9–10 yrs", "To confirm"];
const SIZES_SAREE = ["Free size", "To confirm"];
const SIZES_SHOE_L = ["UK 3", "UK 4", "UK 5", "UK 6", "UK 7", "UK 8", "To confirm"];
const SIZES_SHOE_M = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11", "To confirm"];
const SIZES_BANGLES = ["2.4", "2.6", "2.8", "2.10", "To confirm"];

export type Category = {
  id: string;
  slug: string;
  name: string;
  img: string;
  blurb: string;
};

export type Product = {
  id: string;
  name: string;
  cat: string;
  img: string;
  sizes: string[];
  blurb: string;
};

export const CATS: Category[] = [
  { id: "suits", slug: "ladies-suits", name: "Ladies Suits", img: "suits", blurb: "Daily wear, party wear, and salwar / Punjabi suits." },
  { id: "sarees", slug: "sarees", name: "Sarees", img: "sarees", blurb: "Everyday and party wear sarees." },
  { id: "lehengas", slug: "lehengas", name: "Lehengas", img: "lehengas", blurb: "Lehengas for festive and special occasions." },
  { id: "kids", slug: "kids-wear", name: "Kids Wear", img: "kids", blurb: "Ethnic and daily wear for boys and girls." },
  { id: "mens", slug: "mens-wear", name: "Men's Wear", img: "mens", blurb: "Ethnic and casual wear for men." },
  { id: "footwear", slug: "footwear", name: "Footwear", img: "footwear", blurb: "Ladies and men's footwear." },
  { id: "bangles", slug: "bangles", name: "Bangles", img: "bangles", blurb: "Fancy bangles and sets to match an outfit." },
];

export const PRODUCTS: Product[] = [
  { id: "daily-suits", name: "Daily Wear Ladies Suits", cat: "Ladies Suits", img: "daily-suits", sizes: SIZES_CLOTHING, blurb: `Everyday ladies suits. ${NOTE}` },
  { id: "party-suits", name: "Party Wear Ladies Suits", cat: "Ladies Suits", img: "party-suits", sizes: SIZES_CLOTHING, blurb: `Suits for gatherings and festive days. ${NOTE}` },
  { id: "punjabi-suits", name: "Salwar / Punjabi Suits", cat: "Ladies Suits", img: "punjabi-suits", sizes: SIZES_CLOTHING, blurb: `Salwar and Punjabi-style suits from the ladies ethnic range. ${NOTE}` },
  { id: "everyday-sarees", name: "Everyday Sarees", cat: "Sarees", img: "everyday-sarees", sizes: SIZES_SAREE, blurb: `Sarees for daily wear. ${NOTE}` },
  { id: "party-sarees", name: "Party Wear Sarees", cat: "Sarees", img: "party-sarees", sizes: SIZES_SAREE, blurb: `Sarees for occasions and evenings. ${NOTE}` },
  { id: "lehengas", name: "Lehengas", cat: "Lehengas", img: "lehengas", sizes: SIZES_CLOTHING, blurb: `Lehengas for festive and special occasions. ${NOTE}` },
  { id: "kids-ethnic", name: "Kids Ethnic Wear", cat: "Kids Wear", img: "kids-ethnic", sizes: SIZES_KIDS, blurb: `Ethnic wear for boys and girls. ${NOTE}` },
  { id: "kids-daily", name: "Kids Daily Wear", cat: "Kids Wear", img: "kids-daily", sizes: SIZES_KIDS, blurb: `Everyday clothes for children. ${NOTE}` },
  { id: "mens-ethnic", name: "Men's Ethnic Wear", cat: "Men's Wear", img: "mens-ethnic", sizes: SIZES_CLOTHING, blurb: `Men's ethnic wear from the current store range. ${NOTE}` },
  { id: "mens-casual", name: "Men's Casual Wear", cat: "Men's Wear", img: "mens-casual", sizes: SIZES_CLOTHING, blurb: `Casual shirts and everyday men's wear. ${NOTE}` },
  { id: "ladies-footwear", name: "Ladies Footwear", cat: "Footwear", img: "ladies-footwear", sizes: SIZES_SHOE_L, blurb: `Ladies footwear. Sizes and styles vary — please confirm on WhatsApp. ${NOTE}` },
  { id: "mens-footwear", name: "Men's Footwear", cat: "Footwear", img: "mens-footwear", sizes: SIZES_SHOE_M, blurb: `Men's footwear. Sizes and styles vary — please confirm on WhatsApp. ${NOTE}` },
  { id: "fancy-bangles", name: "Fancy Bangles", cat: "Bangles", img: "fancy-bangles", sizes: SIZES_BANGLES, blurb: `Fancy bangles and chudiyan. Share a size or a colour you want to match. ${NOTE}` },
  { id: "matching-bangles", name: "Bangles to Match Your Outfit", cat: "Bangles", img: "matching-bangles", sizes: SIZES_BANGLES, blurb: `Ask us to match bangles to a suit, saree or lehenga. ${NOTE}` },
];

const FEATURED_IDS = ["daily-suits", "party-suits", "party-sarees", "lehengas", "kids-ethnic", "mens-ethnic"];

const BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export const FEATURED: Product[] = FEATURED_IDS.map((id) => BY_ID[id]);

export function productById(id: string) {
  return BY_ID[id] ?? null;
}

export function categoryByName(name: string) {
  return CATS.find((c) => c.name === name) ?? null;
}

export function categoryByQuery(q: string | null | undefined) {
  if (!q) return null;
  const s = q.trim().toLowerCase();
  return CATS.find((c) => c.slug === s || c.id === s || c.name.toLowerCase() === s) ?? null;
}

export function relatedFor(product: Product) {
  const same = PRODUCTS.filter((x) => x.cat === product.cat && x.id !== product.id);
  const sameIds = new Set(same.map((x) => x.id));
  const feat = FEATURED.filter((x) => x.id !== product.id && !sameIds.has(x.id));
  const used = new Set([...same, ...feat].map((x) => x.id));
  const rest = PRODUCTS.filter((x) => x.cat !== product.cat && x.id !== product.id && !used.has(x.id));
  return [...same, ...feat, ...rest].slice(0, 3);
}
