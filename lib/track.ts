"use client";

import type { InquiryItem } from "@/lib/types";

const SESSION_KEY = "ssc-session";
let lastKey = "";
let lastAt = 0;

export function sessionId() {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return "anonymous-session";
  }
}

function send(url: string, body: unknown) {
  const key = `${url}:${JSON.stringify(body)}`;
  const now = Date.now();
  if (key === lastKey && now - lastAt < 800) return;
  lastKey = key;
  lastAt = now;
  void fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => undefined);
}

export function postEvent(input: { eventType: "page_view" | "click" | "whatsapp"; path: string; label?: string; productId?: string | null }) {
  let referrer = "";
  try {
    const ref = document.referrer;
    if (ref && !ref.startsWith(location.origin)) referrer = ref.slice(0, 300);
  } catch {
    referrer = "";
  }
  send("/api/events", {
    sessionId: sessionId(),
    eventType: input.eventType,
    path: input.path,
    label: input.label ?? "",
    productId: input.productId ?? null,
    referrer,
  });
}

export type InquiryInput = {
  kind: "product" | "cart" | "general";
  message: string;
  productId?: string | null;
  productSlug?: string;
  productName?: string;
  categoryName?: string;
  size?: string;
  colour?: string;
  qty?: number;
  items?: InquiryItem[];
  customerName?: string;
  customerPhone?: string;
  note?: string;
};

export async function recordInquiry(input: InquiryInput) {
  try {
    await fetch("/api/inquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...input,
        sessionId: sessionId(),
        pagePath: location.pathname,
      }),
      keepalive: true,
      signal: AbortSignal.timeout(1500),
    });
  } catch {
    // WhatsApp still opens if the record cannot be saved.
  }
}
