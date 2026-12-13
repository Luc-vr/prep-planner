# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Conventions

Every table belongs to the signed-in user and has Row Level Security turned on. Use this pattern in every migration that creates a table:

```sql
create table public.example (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- ...
  created_at timestamptz not null default now()
);

alter table public.example enable row level security;

create policy "Users manage their own rows" on public.example
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.example (user_id);

-- This project does not grant new tables to the API roles automatically.
-- Without this grant the app gets "permission denied". Never grant to anon.
grant select, insert, update, delete on table public.example to authenticated;
```

A function that only the database itself runs, such as a `pg_cron` job, goes in the `private` schema, which the API does not expose. See `delete_unused_guest_accounts`.

A function the app calls with `supabase.rpc()` uses `security invoker` (so RLS applies) and gets `revoke execute ... from public, anon` plus `grant execute ... to authenticated`. See `save_recipe` for an example.

After a migration: `pnpm db:push` and then `pnpm db:types`.
