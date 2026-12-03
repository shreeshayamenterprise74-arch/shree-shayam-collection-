"use client";

import type { ReactNode } from "react";
import { recordInquiry } from "@/lib/track";

export function WhatsAppLink({
  href,
  className,
  message,
  children,
}: {
  href: string;
  className?: string;
  message: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      target="_blank"
      rel="noopener"
      data-track="whatsapp"
      onClick={() => {
        void recordInquiry({ kind: "general", message });
      }}
    >
      {children}
    </a>
  );
}
