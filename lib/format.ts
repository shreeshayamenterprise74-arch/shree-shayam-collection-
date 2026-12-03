export function priceLabel(price: number | null) {
  if (price == null) return "Ask price on WhatsApp";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
}

export function when(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function money(value: number | string | null | undefined) {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

export function dbError(message: string) {
  if (/duplicate key/i.test(message) && /slug/i.test(message)) {
    return "That link name is already used. Choose another.";
  }
  if (/row-level security|permission denied/i.test(message)) return "You do not have admin access.";
  if (/violates foreign key/i.test(message)) {
    return "This is still used by a product. Move or delete those products first.";
  }
  return message;
}
