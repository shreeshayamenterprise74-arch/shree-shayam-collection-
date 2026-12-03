-- Admin check, first-admin claim, and visit tracking. Safe to run again.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

create or replace function public.claim_admin()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in before creating an admin.';
  end if;
  if exists (select 1 from public.admin_users) then
    raise exception 'An admin already exists';
  end if;
  insert into public.admin_users (user_id) values (auth.uid());
end;
$$;

create or replace function public.record_event(
  p_session_id text,
  p_event_type text,
  p_path text,
  p_label text,
  p_product_id uuid,
  p_referrer text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  if p_event_type not in ('page_view', 'click', 'whatsapp') then
    raise exception 'invalid event';
  end if;
  if p_session_id is null or char_length(p_session_id) < 8 or char_length(p_session_id) > 80 then
    raise exception 'invalid session';
  end if;
  if p_path is null or char_length(p_path) < 1 or char_length(p_path) > 300 then
    raise exception 'invalid path';
  end if;
  if p_label is not null and char_length(p_label) > 120 then
    p_label := left(p_label, 120);
  end if;
  if p_referrer is not null and char_length(p_referrer) > 300 then
    p_referrer := left(p_referrer, 300);
  end if;
  if p_product_id is not null and not exists (select 1 from public.products where id = p_product_id) then
    p_product_id := null;
  end if;

  select count(*) into recent_count
  from public.events
  where session_id = p_session_id
    and created_at > now() - interval '1 minute';
  if recent_count >= 40 then
    return;
  end if;

  insert into public.events (session_id, event_type, path, label, product_id, referrer)
  values (
    p_session_id,
    p_event_type,
    p_path,
    nullif(p_label, ''),
    p_product_id,
    nullif(p_referrer, '')
  );
end;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.claim_admin() from public;
revoke all on function public.record_event(text, text, text, text, uuid, text) from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.claim_admin() to authenticated;
grant execute on function public.record_event(text, text, text, text, uuid, text) to anon, authenticated;
