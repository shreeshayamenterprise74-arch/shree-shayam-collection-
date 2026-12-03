"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { postEvent } from "@/lib/track";

export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    postEvent({ eventType: "page_view", path: pathname });
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const el = target.closest("a, button");
      if (!el || el.getAttribute("data-track") === "whatsapp") return;
      const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (!label) return;
      postEvent({ eventType: "click", path: location.pathname, label });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
