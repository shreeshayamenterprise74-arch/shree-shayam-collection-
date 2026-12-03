-- Faster admin home. Counts visits and sales in the database instead of downloading every row.
-- Safe to run again.

create index if not exists events_type_created_idx on public.events (event_type, created_at desc);

create or replace function public.admin_overview()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when not public.is_admin() then null
    else jsonb_build_object(
      'views_today', (
        select count(*) from public.events
        where event_type = 'page_view' and created_at >= date_trunc('day', now())
      ),
      'views_7', (
        select count(*) from public.events
        where event_type = 'page_view' and created_at >= now() - interval '7 days'
      ),
      'whatsapp_7', (
        select count(*) from public.events
        where event_type = 'whatsapp' and created_at >= now() - interval '7 days'
      ),
      'sales_count', (select count(*) from public.inquiries where status = 'sold'),
      'sales_amount', (select coalesce(sum(sale_amount), 0) from public.inquiries where status = 'sold'),
      'new_count', (select count(*) from public.inquiries where status = 'new')
    )
  end;
$$;

revoke all on function public.admin_overview() from public;
grant execute on function public.admin_overview() to authenticated;
