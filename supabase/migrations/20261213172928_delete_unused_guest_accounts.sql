-- Guest accounts (anonymous users) that have not been used for 90 days are
-- deleted every night, with all their data.
--
-- "Used" means the last time the app signed in or refreshed its token. The app
-- refreshes the token every hour while it is open and whenever it is opened
-- again, which updates auth.sessions.updated_at. auth.users.last_sign_in_at
-- does not change on a refresh, so it alone would also delete guests who still
-- use the app.
--
-- Deleting the user removes its rows in every app table through the
-- "on delete cascade" on user_id, and its sessions in auth. Guests cannot
-- upload photos, so there are no Storage files to remove (Storage does not
-- allow deleting files from SQL).

-- Not in public: functions there can be called through the API with rpc().
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.delete_unused_guest_accounts(inactive_for interval default interval '90 days')
returns integer
language sql
security invoker
set search_path = ''
as $$
  with deleted as (
    delete from auth.users u
    where u.is_anonymous
      -- greatest() skips nulls, e.g. a guest whose sessions are gone.
      and greatest(
        u.created_at,
        u.last_sign_in_at,
        (select max(s.updated_at) from auth.sessions s where s.user_id = u.id)
      ) < now() - inactive_for
    returning u.id
  )
  select count(*)::integer from deleted;
$$;

revoke execute on function private.delete_unused_guest_accounts from public, anon, authenticated;

-- pg_cron runs the job inside the database, every night at 03:17 UTC.
create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'delete-unused-guest-accounts',
  '17 3 * * *',
  $$select private.delete_unused_guest_accounts()$$
);
