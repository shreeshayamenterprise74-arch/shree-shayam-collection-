-- Make Param the only shop admin. Safe to run again.
-- Run in the Supabase SQL editor, then sign in at /admin/login with login id Param.

update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now())
where email = 'param@admin.shreeshayam.local';

delete from public.admin_users;

insert into public.admin_users (user_id)
select id
from auth.users
where email = 'param@admin.shreeshayam.local';
