import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { asUuid, isMissingSchema } from "@/lib/supabase/errors";
import type { InquiryItem } from "@/lib/types";

function text(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function items(value: unknown): InquiryItem[] | null {
  if (!Array.isArray(value)) return null;
  return value.slice(0, 20).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const name = text(row.name, 120);
    if (!name) return [];
    const qty = Number(row.qty);
    return [
      {
        name,
        category: text(row.category, 80) ?? "",
        size: text(row.size, 40) ?? "To confirm",
        colour: text(row.colour, 80) ?? "",
        qty: Number.isFinite(qty) ? Math.min(20, Math.max(1, Math.round(qty))) : 1,
        slug: text(row.slug, 80) ?? "",
      },
    ];
  });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const kind = body.kind;
  const message = text(body.message, 4000);
  if ((kind !== "product" && kind !== "cart" && kind !== "general") || !message) {
    return NextResponse.json({ error: "Invalid inquiry" }, { status: 400 });
  }

  const qty = Number(body.qty);
  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    kind,
    status: "new",
    product_id: asUuid(body.productId),
    product_slug: text(body.productSlug, 80),
    product_name: text(body.productName, 160),
    category_name: text(body.categoryName, 80),
    size: text(body.size, 40),
    colour: text(body.colour, 80),
    qty: Number.isFinite(qty) ? Math.min(20, Math.max(1, Math.round(qty))) : null,
    items: items(body.items),
    customer_name: text(body.customerName, 80),
    customer_phone: text(body.customerPhone, 30),
    note: text(body.note, 400),
    message,
    page_path: text(body.pagePath, 300),
    session_id: text(body.sessionId, 80),
  });

  if (!error) {
    await supabase.rpc("record_event", {
      p_session_id: text(body.sessionId, 80) ?? "anonymous-session",
      p_event_type: "whatsapp",
      p_path: text(body.pagePath, 300) ?? "/",
      p_label: text(body.productName, 120) ?? kind,
      p_product_id: asUuid(body.productId),
      p_referrer: "",
    });
  }

  if (error) {
    if (isMissingSchema(error)) return NextResponse.json({ ok: false }, { status: 503 });
    return NextResponse.json({ error: "Could not save the inquiry" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
