import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { asUuid, isMissingSchema } from "@/lib/supabase/errors";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventType = body.eventType;
  const path = typeof body.path === "string" ? body.path.slice(0, 300) : "";
  const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 80) : "";
  const label = typeof body.label === "string" ? body.label.slice(0, 120) : "";
  const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 300) : "";
  if (eventType !== "page_view" && eventType !== "click" && eventType !== "whatsapp") {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }
  if (!path.startsWith("/") || sessionId.length < 8) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_event", {
    p_session_id: sessionId,
    p_event_type: eventType,
    p_path: path,
    p_label: label,
    p_product_id: asUuid(body.productId),
    p_referrer: referrer,
  });

  if (error) {
    if (isMissingSchema(error)) return NextResponse.json({ ok: false }, { status: 503 });
    return NextResponse.json({ error: "Could not record the visit" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
