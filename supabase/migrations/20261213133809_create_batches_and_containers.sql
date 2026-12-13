-- planned: the batch is not confirmed yet. in_stock: cooked and at home.
-- eaten and discarded are only stored when set by hand; "eaten after the
-- meal slot time" is derived in the app (src/domain/containers.ts).
create type public.container_status as enum ('planned', 'in_stock', 'eaten', 'discarded');

-- A cooking session: a recipe x a number of servings on a date.
create table public.batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- restrict: a recipe with batches cannot be deleted, only archived.
  recipe_id uuid not null references public.recipes (id) on delete restrict,
  cook_date date not null,
  servings integer not null check (servings > 0),
  -- null until the cooking day is confirmed.
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.batches enable row level security;

create policy "Users manage their own rows" on public.batches
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.batches (user_id);
create index on public.batches (recipe_id);
create index on public.batches (cook_date);

grant select, insert, update, delete on table public.batches to authenticated;

-- One serving of a batch. Scheduled on a day and meal slot, or free.
create table public.containers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  batch_id uuid not null references public.batches (id) on delete cascade,
  status public.container_status not null default 'planned',
  scheduled_date date,
  meal_slot public.meal_slot,
  -- When it was last scheduled: "most recently scheduled" is preselected
  -- when confirming fewer servings.
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  -- Scheduled means all three are set; free means none are.
  check ((scheduled_date is null) = (meal_slot is null)),
  check ((scheduled_date is null) = (scheduled_at is null))
);

alter table public.containers enable row level security;

create policy "Users manage their own rows" on public.containers
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.containers (user_id);
create index on public.containers (batch_id);
create index on public.containers (scheduled_date);

grant select, insert, update, delete on table public.containers to authenticated;

-- Plans a batch with its containers. p_schedule is a JSON array of
-- { date, meal_slot }, one per scheduled serving; the remaining servings
-- become free containers. Returns the batch id.
create function public.plan_batch(
  p_recipe_id uuid,
  p_cook_date date,
  p_servings integer,
  p_schedule jsonb
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if jsonb_array_length(p_schedule) > p_servings then
    raise exception 'More scheduled servings than servings';
  end if;

  insert into public.batches (recipe_id, cook_date, servings)
  values (p_recipe_id, p_cook_date, p_servings)
  returning id into saved_id;

  insert into public.containers (batch_id, scheduled_date, meal_slot, scheduled_at)
  select saved_id, (item ->> 'date')::date, (item ->> 'meal_slot')::public.meal_slot, now()
  from jsonb_array_elements(p_schedule) as item;

  insert into public.containers (batch_id)
  select saved_id
  from generate_series(1, p_servings - jsonb_array_length(p_schedule));

  return saved_id;
end;
$$;

-- Moves a batch that is not confirmed yet and changes its servings. Extra
-- servings become free containers; with fewer servings, free containers are
-- removed first, then the most recently scheduled ones.
create function public.update_batch(
  p_batch_id uuid,
  p_cook_date date,
  p_servings integer
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_count integer;
begin
  update public.batches
  set cook_date = p_cook_date, servings = p_servings
  where id = p_batch_id and confirmed_at is null;

  if not found then
    raise exception 'Batch % not found or already confirmed', p_batch_id;
  end if;

  select count(*) into current_count from public.containers where batch_id = p_batch_id;

  if p_servings > current_count then
    insert into public.containers (batch_id)
    select p_batch_id from generate_series(1, p_servings - current_count);
  elsif p_servings < current_count then
    delete from public.containers
    where id in (
      select id from public.containers
      where batch_id = p_batch_id
      order by scheduled_at desc nulls first
      limit current_count - p_servings
    );
  end if;
end;
$$;

-- Cancels a batch that is not confirmed yet. Its containers go with it.
create function public.cancel_batch(p_batch_id uuid) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.batches where id = p_batch_id and confirmed_at is null;

  if not found then
    raise exception 'Batch % not found or already confirmed', p_batch_id;
  end if;
end;
$$;

-- Confirms a cooking day with the actual number of servings. p_dropped lists
-- the containers that were not made. More servings than planned become free
-- containers. All remaining containers go into stock.
create function public.confirm_batch(
  p_batch_id uuid,
  p_servings integer,
  p_dropped uuid[]
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  remaining integer;
begin
  update public.batches
  set confirmed_at = now(), servings = p_servings
  where id = p_batch_id and confirmed_at is null;

  if not found then
    raise exception 'Batch % not found or already confirmed', p_batch_id;
  end if;

  delete from public.containers where batch_id = p_batch_id and id = any (p_dropped);

  select count(*) into remaining from public.containers where batch_id = p_batch_id;

  if remaining > p_servings then
    raise exception 'Drop % more containers', remaining - p_servings;
  elsif remaining < p_servings then
    insert into public.containers (batch_id)
    select p_batch_id from generate_series(1, p_servings - remaining);
  end if;

  update public.containers set status = 'in_stock' where batch_id = p_batch_id;
end;
$$;

revoke execute on function public.plan_batch, public.update_batch, public.cancel_batch, public.confirm_batch
  from public, anon;
grant execute on function public.plan_batch, public.update_batch, public.cancel_batch, public.confirm_batch
  to authenticated;
