-- Row access and grants. Safe to run again.

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.inquiries enable row level security;
alter table public.events enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "public reads categories" on public.categories;
drop policy if exists "admin writes categories" on public.categories;
create policy "public reads categories" on public.categories
  for select to anon, authenticated
  using (active or public.is_admin());
create policy "admin writes categories" on public.categories
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public reads products" on public.products;
drop policy if exists "admin writes products" on public.products;
create policy "public reads products" on public.products
  for select to anon, authenticated
  using (active or public.is_admin());
create policy "admin writes products" on public.products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public reads product images" on public.product_images;
drop policy if exists "admin writes product images" on public.product_images;
create policy "public reads product images" on public.product_images
  for select to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.products
      where products.id = product_images.product_id and products.active
    )
  );
create policy "admin writes product images" on public.product_images
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "anyone sends an inquiry" on public.inquiries;
drop policy if exists "admin reads inquiries" on public.inquiries;
drop policy if exists "admin updates inquiries" on public.inquiries;
drop policy if exists "admin deletes inquiries" on public.inquiries;
create policy "anyone sends an inquiry" on public.inquiries
  for insert to anon, authenticated
  with check (
    status = 'new'
    and sale_amount is null
    and admin_note is null
    and kind in ('product', 'cart', 'general')
    and char_length(message) between 1 and 4000
    and (customer_name is null or char_length(customer_name) <= 80)
    and (customer_phone is null or char_length(customer_phone) <= 30)
    and (note is null or char_length(note) <= 400)
    and (page_path is null or char_length(page_path) <= 300)
    and (session_id is null or char_length(session_id) <= 80)
  );
create policy "admin reads inquiries" on public.inquiries
  for select to authenticated
  using (public.is_admin());
create policy "admin updates inquiries" on public.inquiries
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
create policy "admin deletes inquiries" on public.inquiries
  for delete to authenticated
  using (public.is_admin());

drop policy if exists "admin reads events" on public.events;
create policy "admin reads events" on public.events
  for select to authenticated
  using (public.is_admin());

drop policy if exists "read own admin row" on public.admin_users;
create policy "read own admin row" on public.admin_users
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

revoke all on public.categories from anon, authenticated;
revoke all on public.products from anon, authenticated;
revoke all on public.product_images from anon, authenticated;
revoke all on public.inquiries from anon, authenticated;
revoke all on public.events from anon, authenticated;
revoke all on public.admin_users from anon, authenticated;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.product_images to anon, authenticated;
grant insert, update, delete on public.product_images to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;
grant select on public.events to authenticated;
grant select on public.admin_users to authenticated;
