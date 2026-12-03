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
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, error: "Sign in again." as const };
  return { supabase, error: null, user };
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

export async function updateInquiry(formData: FormData) {
  const auth = await requireUser();
  if (auth.error) return { error: auth.error };
  const { supabase } = auth;
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "new");
  if (!["new", "contacted", "sold", "lost"].includes(status)) return { error: "Choose a status." };

  let saleAmount: number | null = null;
  try {
    saleAmount = parsePrice(formData.get("saleAmount"));
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Enter a valid sale amount." };
  }

  const { error } = await supabase
    .from("inquiries")
    .update({
      status,
      sale_amount: saleAmount,
      admin_note: String(formData.get("adminNote") || "").trim() || null,
      customer_name: String(formData.get("customerName") || "").trim() || null,
      customer_phone: String(formData.get("customerPhone") || "").trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: dbError(error.message) };
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
