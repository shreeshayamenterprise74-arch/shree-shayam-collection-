import { cache } from "react";
import { unstable_cache } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { isMissingSchema } from "@/lib/supabase/errors";
import { money } from "@/lib/format";
import type { AdminCategory, AdminProduct, Inquiry, InquiryItem, InquiryStatus } from "@/lib/types";

async function signedInUserId(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user?.id ?? null;
}

const adminGate = cache(async function adminGate() {
  const supabase = await createClient();
  const userId = await signedInUserId(supabase);
  const user = userId ? { id: userId } : null;
  if (!user) return { supabase, user: null, isAdmin: false, ready: true };
  const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (isMissingSchema(error)) return { supabase, user, isAdmin: false, ready: false };
  return { supabase, user, isAdmin: Boolean(data), ready: true };
});

const cachedSchemaReady = unstable_cache(
  async () => {
    const supabase = createPublicClient();
    if (!supabase) return false;
    const { error } = await supabase.from("categories").select("id").limit(1);
    return !isMissingSchema(error);
  },
  ["schema-ready"],
  { revalidate: 60 },
);

export async function schemaReady() {
  return cachedSchemaReady();
}

export async function adminUser() {
  return adminGate();
}

export async function requireSession() {
  const supabase = await createClient();
  const userId = await signedInUserId(supabase);
  if (!userId) redirect("/admin/login");
  return { supabase, userId };
}

export async function requireAdmin() {
  const gate = await adminGate();
  if (!gate.ready || !gate.user || !gate.isAdmin) redirect("/admin/login");
  return gate;
}

async function adminDb() {
  return createClient();
}

export function projectSqlUrl() {
  const match = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([a-z0-9]+)\.supabase\.co/i);
  return match ? `https://supabase.com/dashboard/project/${match[1]}/sql/new` : "https://supabase.com/dashboard";
}

type CategoryRecord = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  image_key: string;
  image_url: string | null;
  image_path: string | null;
  active: boolean;
  sort_order: number;
};

export async function listCategories() {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, blurb, image_key, image_url, image_path, active, sort_order")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  return ((data ?? []) as CategoryRecord[]).map(mapCategory);
}

export async function getCategory(id: string) {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapCategory(data as CategoryRecord) : null;
}

function mapCategory(row: CategoryRecord): AdminCategory {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    blurb: row.blurb,
    imageKey: row.image_key,
    imageUrl: row.image_url,
    imagePath: row.image_path,
    active: row.active,
    sortOrder: row.sort_order,
  };
}

type ProductRecord = {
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
  category_id: string;
  categories: { name: string } | { name: string }[] | null;
  product_images: { id: string; image_url: string; path: string; sort_order: number }[] | null;
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  price: number | null;
  active: boolean;
  featured: boolean;
  category: string;
  categoryId: string;
  imageUrl: string | null;
  imageKey: string;
};

export async function listProducts() {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, price, active, featured, image_key, sort_order, category_id, categories(name)")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as ProductRecord[]).map((row) => {
    const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
    const images = (row.product_images ?? []).slice().sort((a, b) => a.sort_order - b.sort_order);
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      price: money(row.price),
      active: row.active,
      featured: row.featured,
      category: category?.name ?? "",
      categoryId: row.category_id,
      imageUrl: images[0]?.image_url ?? null,
      imageKey: row.image_key,
    } satisfies ProductListItem;
  });
}

export async function getProduct(id: string) {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, blurb, price, sizes, image_key, featured, active, sort_order, category_id, product_images(id, image_url, path, sort_order)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as unknown as ProductRecord;
  const images = (row.product_images ?? []).slice().sort((a, b) => a.sort_order - b.sort_order);
  const product: AdminProduct = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    blurb: row.blurb,
    price: money(row.price),
    sizes: row.sizes ?? [],
    imageKey: row.image_key,
    featured: row.featured,
    active: row.active,
    sortOrder: row.sort_order,
    categoryId: row.category_id,
    images: images.map((image) => ({ id: image.id, url: image.image_url, path: image.path })),
  };
  return product;
}

type InquiryRecord = {
  id: string;
  created_at: string;
  kind: Inquiry["kind"];
  status: InquiryStatus;
  product_slug: string | null;
  product_name: string | null;
  category_name: string | null;
  size: string | null;
  colour: string | null;
  qty: number | null;
  items: InquiryItem[] | null;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  message: string | null;
  page_path: string | null;
  sale_amount: number | string | null;
  admin_note: string | null;
};

function mapInquiry(row: InquiryRecord): Inquiry {
  return {
    id: row.id,
    createdAt: row.created_at,
    kind: row.kind,
    status: row.status,
    productSlug: row.product_slug,
    productName: row.product_name,
    categoryName: row.category_name,
    size: row.size,
    colour: row.colour,
    qty: row.qty,
    items: Array.isArray(row.items) ? row.items : [],
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    note: row.note,
    message: row.message ?? "",
    pagePath: row.page_path,
    saleAmount: money(row.sale_amount),
    adminNote: row.admin_note,
  };
}

const INQUIRY_LIST =
  "id, created_at, kind, status, product_name, customer_name, customer_phone, sale_amount";

export async function listInquiries() {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("inquiries")
    .select(INQUIRY_LIST)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return ((data ?? []) as InquiryRecord[]).map(mapInquiry);
}

export async function getInquiry(id: string) {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("inquiries").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapInquiry(data as InquiryRecord) : null;
}

export type VisitStats = {
  viewsToday: number;
  views7: number;
  whatsapp7: number;
  salesCount: number;
  salesAmount: number;
  newCount: number;
};

export async function visitStats(): Promise<VisitStats> {
  const supabase = await adminDb();
  const { data, error } = await supabase.rpc("admin_overview");
  if (!error && data && typeof data === "object") {
    const row = data as Record<string, number>;
    return {
      viewsToday: Number(row.views_today) || 0,
      views7: Number(row.views_7) || 0,
      whatsapp7: Number(row.whatsapp_7) || 0,
      salesCount: Number(row.sales_count) || 0,
      salesAmount: Number(row.sales_amount) || 0,
      newCount: Number(row.new_count) || 0,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const week = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const day = today.toISOString();
  const tally = (eventType: string, since: string) =>
    supabase.from("events").select("id", { count: "exact", head: true }).eq("event_type", eventType).gte("created_at", since);

  const [viewsToday, views7, whatsapp7, sold, fresh] = await Promise.all([
    tally("page_view", day),
    tally("page_view", week),
    tally("whatsapp", week),
    supabase.from("inquiries").select("sale_amount").eq("status", "sold"),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);

  return {
    viewsToday: viewsToday.count ?? 0,
    views7: views7.count ?? 0,
    whatsapp7: whatsapp7.count ?? 0,
    salesCount: sold.data?.length ?? 0,
    salesAmount: (sold.data ?? []).reduce((sum, row) => sum + (money(row.sale_amount) ?? 0), 0),
    newCount: fresh.count ?? 0,
  };
}
