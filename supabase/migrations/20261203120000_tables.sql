-- Tables and indexes. Safe to run again.

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  blurb text not null default '',
  image_key text not null default '',
  image_path text,
  image_url text,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  slug text not null unique,
  name text not null,
  blurb text not null default '',
  price numeric(12, 2),
  currency text not null default 'INR',
  sizes text[] not null default array['To confirm']::text[],
  image_key text not null default '',
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_price_nonnegative check (price is null or price >= 0)
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  path text not null,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  kind text not null default 'general' check (kind in ('product', 'cart', 'general')),
  status text not null default 'new' check (status in ('new', 'contacted', 'sold', 'lost')),
  product_id uuid references public.products (id) on delete set null,
  product_slug text,
  product_name text,
  category_name text,
  size text,
  colour text,
  qty integer,
  items jsonb,
  customer_name text,
  customer_phone text,
  note text,
  message text not null,
  page_path text,
  session_id text,
  sale_amount numeric(12, 2),
  admin_note text,
  constraint inquiries_sale_nonnegative check (sale_amount is null or sale_amount >= 0)
);

create table if not exists public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id text not null,
  event_type text not null check (event_type in ('page_view', 'click', 'whatsapp')),
  path text not null,
  label text,
  product_id uuid references public.products (id) on delete set null,
  referrer text
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists inquiries_created_idx on public.inquiries (created_at desc);
create index if not exists inquiries_status_idx on public.inquiries (status);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_session_idx on public.events (session_id, created_at desc);
