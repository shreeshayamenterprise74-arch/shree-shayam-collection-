export type Product = {
  id: string;
  dbId: string | null;
  name: string;
  cat: string;
  catSlug: string;
  img: string;
  imageUrl: string | null;
  gallery: string[];
  sizes: string[];
  blurb: string;
  price: number | null;
  featured: boolean;
  active: boolean;
};

export type Category = {
  id: string;
  dbId: string | null;
  name: string;
  img: string;
  imageUrl: string | null;
  blurb: string;
  active: boolean;
};

export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  imageKey: string;
  imageUrl: string | null;
  imagePath: string | null;
  active: boolean;
  sortOrder: number;
};

export type AdminImage = {
  id: string;
  url: string;
  path: string;
};

export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  price: number | null;
  sizes: string[];
  imageKey: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  categoryId: string;
  images: AdminImage[];
};

export type InquiryItem = {
  name: string;
  category: string;
  size: string;
  colour: string;
  qty: number;
  slug: string;
};

export type InquiryStatus = "new" | "contacted" | "sold" | "lost";

export type Inquiry = {
  id: string;
  createdAt: string;
  kind: "product" | "cart" | "general";
  status: InquiryStatus;
  productSlug: string | null;
  productName: string | null;
  categoryName: string | null;
  size: string | null;
  colour: string | null;
  qty: number | null;
  items: InquiryItem[];
  customerName: string | null;
  customerPhone: string | null;
  note: string | null;
  message: string;
  pagePath: string | null;
  saleAmount: number | null;
  adminNote: string | null;
};
