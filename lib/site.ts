/** WhatsApp number — TEMPORARY PLACEHOLDER.
 *  +91 82782 23406 belongs to a different listing
 *  (Shree Shyam Collection, Ashri Gate, Jind), not the
 *  Eklavya Stadium store. Swap this one constant. */
export const WHATSAPP_NUMBER = "918278223406";

export const SITE_URL = "https://shree-shayam-collection.vercel.app";

export const MAPS_DIR =
  "https://www.google.com/maps/dir/?api=1&destination=29.32459,76.34863&destination_place_id=ChIJOaw_jjAEEjkRETg_vc5V3NE";

export const MAPS_EMBED =
  "https://maps.google.com/maps?q=29.32459,76.34863&hl=en&z=16&output=embed";

export const STORE = {
  name: "Shree Shayam Collection Enterprises",
  shortName: "Shree Shayam",
  addressLines: ["Eklavya Stadium", "Safidon Bypass Rd", "Urban Estate, Jind", "Haryana 126102"],
  addressInline: "Eklavya Stadium, Safidon Bypass Rd, Urban Estate, Jind, Haryana 126102",
  hours: "9:00 AM – 8:00 PM",
  hoursShort: "Daily, 9:00 AM – 8:00 PM",
};

export function waUrl(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function displayPhone() {
  const n = WHATSAPP_NUMBER;
  if (n.startsWith("91") && n.length === 12) {
    return `+91 ${n.slice(2, 7)} ${n.slice(7)}`;
  }
  return `+${n}`;
}

export const TEL = `tel:+${WHATSAPP_NUMBER}`;

export const GREETING_TEXT =
  "Hello, I would like to enquire about your collection at Shree Shayam Collection, Jind.";

export const GREETING = waUrl(GREETING_TEXT);

export type CartItem = {
  id: string;
  name: string;
  cat: string;
  img: string;
  imageSrc?: string;
  size: string;
  colour: string;
  qty: number;
};

export function enquireText(product: { name: string; cat: string }, size: string, qty: number, colour: string) {
  const lines = [
    "Hello, I would like to enquire about a piece at Shree Shayam Collection, Jind.",
    "",
    `Product: ${product.name}`,
    `Category: ${product.cat}`,
    `Size: ${size || "To confirm"}`,
    `Qty: ${qty || 1}`,
  ];
  if (colour) lines.push(`Colour / design: ${colour}`);
  lines.push("");
  lines.push("Please share the price and availability.");
  return lines.join("\n");
}

export function orderMessage(
  items: CartItem[],
  fields: { name: string; phone: string; address: string; city: string; note: string },
) {
  const lines: string[] = ["Hello, I would like to place an order at Shree Shayam Collection, Jind.", ""];
  items.forEach((it, i) => {
    let line = `${i + 1}. ${it.name}\n   Category: ${it.cat}\n   Size: ${it.size}`;
    if (it.colour) line += `\n   Colour / design: ${it.colour}`;
    line += `\n   Qty: ${it.qty}`;
    lines.push(line);
  });
  lines.push("");
  lines.push(`Name: ${fields.name}`);
  lines.push(`Phone: ${fields.phone}`);
  if (fields.address) lines.push(`Address: ${fields.address}`);
  if (fields.city) lines.push(`City: ${fields.city}`);
  if (fields.note) lines.push(`Note: ${fields.note}`);
  lines.push("");
  lines.push("Please confirm availability and the price. There is no payment on the website.");
  return lines.join("\n");
}
