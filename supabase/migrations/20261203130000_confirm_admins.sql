-- Confirm admin accounts that were created while email confirmation was on.
-- Run once in the Supabase SQL editor. This does not send email.

update auth.users
set email_confirmed_at = now()
where email_confirmed_at is null;
