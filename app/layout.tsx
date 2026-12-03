import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import { SiteShell } from "@/components/site-shell";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Shree Shayam Collection | Ethnic wear in Jind",
    template: "%s",
  },
  description:
    "Ladies suits, sarees, lehengas, kids wear, men’s wear, footwear and bangles at Shree Shayam Collection Enterprises, near Eklavya Stadium on Safidon Bypass Road, Jind. Open daily 9 AM–8 PM. Enquire or order on WhatsApp.",
  icons: {
    icon: [
      { url: "/img/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/img/favicon-64.png?v=2", sizes: "64x64", type: "image/png" },
    ],
    apple: "/img/mark-256.png?v=2",
  },
  openGraph: {
    type: "website",
    images: ["/img/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#48C9B0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/cormorant-600.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/outfit-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
