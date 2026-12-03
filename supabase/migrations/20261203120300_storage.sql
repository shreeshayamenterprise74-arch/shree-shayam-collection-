-- Product photo bucket. Safe to run again.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog',
  'catalog',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public reads catalog images" on storage.objects;
drop policy if exists "admin uploads catalog images" on storage.objects;
drop policy if exists "admin updates catalog images" on storage.objects;
drop policy if exists "admin deletes catalog images" on storage.objects;
create policy "public reads catalog images" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'catalog');
create policy "admin uploads catalog images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'catalog' and public.is_admin());
create policy "admin updates catalog images" on storage.objects
  for update to authenticated
  using (bucket_id = 'catalog' and public.is_admin())
  with check (bucket_id = 'catalog' and public.is_admin());
create policy "admin deletes catalog images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'catalog' and public.is_admin());
