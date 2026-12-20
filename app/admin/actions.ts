"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { dbError, slugify } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

function checked(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function parsePrice(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const number = Number(raw);
  if (!Number.isFinite(number) || number < 0 || number > 10000000) {
    throw new Error("Enter a valid price in rupees, or leave it blank to ask on WhatsApp.");
  }
  return Math.round(number * 100) / 100;
}

function parseSizes(value: FormDataEntryValue | null) {
  const sizes = String(value ?? "")
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean)
    .slice(0, 24);
  return sizes.length ? sizes : ["To confirm"];
}

function extension(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "jpeg" || ext === "jpg") return "jpg";
  if (ext === "png" || ext === "webp" || ext === "gif") return ext;
  return "jpg";
}

async function filesFrom(formData: FormData, name: string) {
  const files = formData.getAll(name).filter((file): file is File => file instanceof File && file.size > 0);
  for (const file of files) {
    if (file.size > 5 * 1024 * 1024) throw new Error("Each image must be 5 MB or smaller.");
    if (!file.type.startsWith("image/")) throw new Error("Upload image files only.");
  }
  return files;
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return { supabase, error: "Sign in again." as const };
  return { supabase, error: null, user: { id: userId } };
}

export async function saveCategory(formData: FormData) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;

  try {
    const id = String(formData.get("id") || "");
    const name = String(formData.get("name") || "").trim();
    const slug = slugify(String(formData.get("slug") || name));
    const blurb = String(formData.get("blurb") || "").trim();
    const imageKey = String(formData.get("imageKey") || "").trim();
    const sortOrder = Number(formData.get("sortOrder") || 0);
    if (!name || !slug) return { error: "Enter a category name." };

    const row = {
      name,
      slug,
      blurb,
      image_key: imageKey,
      sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
      active: checked(formData, "active"),
      updated_at: new Date().toISOString(),
    };

    let categoryId = id;
    if (id) {
      const { error } = await supabase.from("categories").update(row).eq("id", id);
      if (error) return { error: dbError(error.message) };
    } else {
      const { data, error } = await supabase.from("categories").insert(row).select("id").single();
      if (error || !data) return { error: dbError(error?.message || "Could not create the category.") };
      categoryId = data.id;
    }

    const removeImage = formData.get("removeImage") === "on";
    const [file] = await filesFrom(formData, "image");
    if (removeImage || file) {
      const { data: current } = await supabase.from("categories").select("image_path").eq("id", categoryId).single();
      if (current?.image_path) await supabase.storage.from("catalog").remove([current.image_path]);
      if (!file) {
        await supabase.from("categories").update({ image_path: null, image_url: null }).eq("id", categoryId);
      }
    }
    if (file) {
      const path = `categories/${categoryId}/${crypto.randomUUID()}.${extension(file.name)}`;
      const { error: uploadError } = await supabase.storage.from("catalog").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) return { error: uploadError.message };
      const { data: pub } = supabase.storage.from("catalog").getPublicUrl(path);
      const { error } = await supabase
        .from("categories")
        .update({ image_path: path, image_url: pub.publicUrl })
        .eq("id", categoryId);
      if (error) return { error: dbError(error.message) };
    }

    revalidateTag("catalog");
    revalidatePath("/", "layout");
    return { id: categoryId };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save the category." };
  }
}

async function swapSort(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: "categories" | "products",
  id: string,
  direction: "up" | "down",
  categoryId?: string,
) {
  let query = supabase.from(table).select("id, sort_order").order("sort_order").order("name");
  if (table === "products" && categoryId) query = query.eq("category_id", categoryId);
  const { data: rows, error } = await query;
  if (error || !rows) return { error: dbError(error?.message || "Could not change the order.") };
  const index = rows.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= rows.length) return { ok: true };
  const current = rows[index];
  const other = rows[swapWith];
  const currentOrder = current.sort_order === other.sort_order ? index : current.sort_order;
  const otherOrder = current.sort_order === other.sort_order ? swapWith : other.sort_order;
  const first = await supabase.from(table).update({ sort_order: otherOrder }).eq("id", current.id);
  if (first.error) return { error: dbError(first.error.message) };
  const second = await supabase.from(table).update({ sort_order: currentOrder }).eq("id", other.id);
  if (second.error) return { error: dbError(second.error.message) };
  revalidateTag("catalog");
  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function moveCategory(id: string, direction: "up" | "down") {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  return swapSort(auth.supabase, "categories", id, direction);
}

export async function moveProduct(id: string, direction: "up" | "down", categoryId?: string) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  return swapSort(auth.supabase, "products", id, direction, categoryId);
}

export async function deleteCategory(id: string) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;
  const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
  if (count) return { error: "Delete or move the products in this category first." };

  const { data: current } = await supabase.from("categories").select("image_path").eq("id", id).single();
  if (current?.image_path) await supabase.storage.from("catalog").remove([current.image_path]);
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { error: dbError(error.message) };
  revalidateTag("catalog");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveProduct(formData: FormData) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;

  try {
    const id = String(formData.get("id") || "");
    const name = String(formData.get("name") || "").trim();
    const slug = slugify(String(formData.get("slug") || name));
    const categoryId = String(formData.get("categoryId") || "");
    const blurb = String(formData.get("blurb") || "").trim();
    const imageKey = String(formData.get("imageKey") || "").trim();
    const sortOrder = Number(formData.get("sortOrder") || 0);
    if (!name || !slug) return { error: "Enter a product name." };
    if (!categoryId) return { error: "Choose a category." };

    const row = {
      name,
      slug,
      category_id: categoryId,
      blurb,
      price: parsePrice(formData.get("price")),
      sizes: parseSizes(formData.get("sizes")),
      image_key: imageKey,
      featured: checked(formData, "featured"),
      active: checked(formData, "active"),
      sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
      updated_at: new Date().toISOString(),
    };

    let productId = id;
    if (id) {
      const { error } = await supabase.from("products").update(row).eq("id", id);
      if (error) return { error: dbError(error.message) };
    } else {
      const { data, error } = await supabase.from("products").insert(row).select("id").single();
      if (error || !data) return { error: dbError(error?.message || "Could not create the product.") };
      productId = data.id;
    }

    const removeIds = formData.getAll("removeImage").map(String).filter(Boolean);
    if (removeIds.length) {
      const { data: existing } = await supabase.from("product_images").select("id, path").in("id", removeIds);
      if (existing?.length) {
        await supabase.storage.from("catalog").remove(existing.map((image) => image.path));
        await supabase.from("product_images").delete().in(
          "id",
          existing.map((image) => image.id),
        );
      }
    }

    const files = await filesFrom(formData, "images");
    for (const [index, file] of files.entries()) {
      const path = `products/${productId}/${crypto.randomUUID()}.${extension(file.name)}`;
      const { error: uploadError } = await supabase.storage.from("catalog").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) return { error: uploadError.message };
      const { data: pub } = supabase.storage.from("catalog").getPublicUrl(path);
      const { error } = await supabase.from("product_images").insert({
        product_id: productId,
        path,
        image_url: pub.publicUrl,
        sort_order: index,
      });
      if (error) return { error: dbError(error.message) };
    }

    revalidateTag("catalog");
    revalidatePath("/", "layout");
    return { id: productId };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not save the product." };
  }
}

export async function deleteProduct(id: string) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;
  const { data: images } = await supabase.from("product_images").select("path").eq("product_id", id);
  if (images?.length) await supabase.storage.from("catalog").remove(images.map((image) => image.path));
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { error: dbError(error.message) };
  revalidateTag("catalog");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function createInquiry(formData: FormData) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;
  const kind = String(formData.get("kind") || "general");
  if (!["product", "cart", "general"].includes(kind)) return { error: "Choose an order type." };
  const customerName = String(formData.get("customerName") || "").trim();
  const customerPhone = String(formData.get("customerPhone") || "").trim();
  const productName = String(formData.get("productName") || "").trim();
  const note = String(formData.get("note") || "").trim();
  const message =
    String(formData.get("message") || "").trim() ||
    ["Shop order", customerName && `Name: ${customerName}`, customerPhone && `Phone: ${customerPhone}`, productName && `About: ${productName}`, note]
      .filter(Boolean)
      .join("\n");
  if (!message) return { error: "Enter the order details." };

  const { data, error } = await supabase
    .from("inquiries")
    .insert({
      kind,
      status: "new",
      product_name: productName || null,
      customer_name: customerName || null,
      customer_phone: customerPhone || null,
      note: note || null,
      message: message.slice(0, 4000),
      page_path: "/admin/inquiries/new",
    })
    .select("id")
    .single();
  if (error || !data) return { error: dbError(error?.message || "Could not save the order.") };
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { id: data.id };
}

export async function deleteInquiry(id: string) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { error } = await auth.supabase.from("inquiries").delete().eq("id", id);
  if (error) return { error: dbError(error.message) };
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateInquiry(formData: FormData) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "new");
  const kind = String(formData.get("kind") || "general");
  if (!id) return { error: "Missing order." };
  if (!["new", "contacted", "sold", "lost"].includes(status)) return { error: "Choose a status." };
  if (!["product", "cart", "general"].includes(kind)) return { error: "Choose an order type." };

  const message = String(formData.get("message") || "").trim();
  if (!message) return { error: "Enter the order details." };

  let saleAmount: number | null = null;
  try {
    saleAmount = parsePrice(formData.get("saleAmount"));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Enter a valid sale amount." };
  }

  const qtyRaw = String(formData.get("qty") || "").trim();
  let qty: number | null = null;
  if (qtyRaw) {
    const parsed = Number(qtyRaw);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 20) return { error: "Quantity must be between 1 and 20." };
    qty = Math.round(parsed);
  }

  const { error } = await supabase
    .from("inquiries")
    .update({
      kind,
      status,
      product_name: String(formData.get("productName") || "").trim() || null,
      category_name: String(formData.get("categoryName") || "").trim() || null,
      size: String(formData.get("size") || "").trim() || null,
      colour: String(formData.get("colour") || "").trim() || null,
      qty,
      note: String(formData.get("note") || "").trim() || null,
      message: message.slice(0, 4000),
      sale_amount: saleAmount,
      admin_note: String(formData.get("adminNote") || "").trim() || null,
      customer_name: String(formData.get("customerName") || "").trim() || null,
      customer_phone: String(formData.get("customerPhone") || "").trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: dbError(error.message) };
  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);
  revalidatePath("/admin");
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
