-- The three possible meal slots. An enum so the generated TypeScript type is
-- 'breakfast' | 'lunch' | 'dinner', and containers can reuse it later.
create type public.meal_slot as enum ('breakfast', 'lunch', 'dinner');

-- Per user: which meal slots are used and at what time. A missing row means
-- the slot still has its default settings (see src/domain/mealSlots.ts).
create table public.meal_slots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slot public.meal_slot not null,
  enabled boolean not null default true,
  time_of_day time not null,
  created_at timestamptz not null default now(),
  unique (user_id, slot)
);

alter table public.meal_slots enable row level security;

create policy "Users manage their own rows" on public.meal_slots
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- No separate index on user_id: the unique (user_id, slot) index covers it.
