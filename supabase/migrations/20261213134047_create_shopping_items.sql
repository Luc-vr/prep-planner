-- One row per contribution to the shopping list: a manual item, or one
-- ingredient of a batch. The app adds up rows for the same ingredient when it
-- shows the list, so cancelling a batch can remove exactly its own rows.
create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Linked to an ingredient, or free text (such as toilet paper).
  ingredient_id uuid references public.ingredients (id) on delete restrict,
  name text check (btrim(name) <> ''),
  -- In the ingredient's unit. Optional for manual items.
  amount numeric check (amount > 0),
  -- The batch that added it. Kept when the batch is gone.
  batch_id uuid references public.batches (id) on delete set null,
  -- Checked-off items disappear one day after this moment.
  checked_at timestamptz,
  created_at timestamptz not null default now(),
  -- Exactly one of ingredient_id and name.
  check ((ingredient_id is null) <> (name is null))
);

alter table public.shopping_items enable row level security;

create policy "Users manage their own rows" on public.shopping_items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.shopping_items (user_id);
create index on public.shopping_items (ingredient_id);
create index on public.shopping_items (batch_id);

grant select, insert, update, delete on table public.shopping_items to authenticated;

-- Adds the ingredients of a batch, times its servings, to the shopping list.
create function public.add_batch_to_shopping_list(p_batch_id uuid) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.shopping_items (ingredient_id, amount, batch_id)
  select ri.ingredient_id, ri.amount_per_serving * b.servings, b.id
  from public.batches b
  join public.recipe_ingredients ri on ri.recipe_id = b.recipe_id
  where b.id = p_batch_id;

  if not found then
    raise exception 'Batch % not found', p_batch_id;
  end if;
end;
$$;

-- Cancelling a batch now also removes its shopping items that have not been
-- checked off yet.
create or replace function public.cancel_batch(p_batch_id uuid) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.shopping_items where batch_id = p_batch_id and checked_at is null;

  delete from public.batches where id = p_batch_id and confirmed_at is null;

  if not found then
    -- Also undoes the delete above: the whole function is one transaction.
    raise exception 'Batch % not found or already confirmed', p_batch_id;
  end if;
end;
$$;

revoke execute on function public.add_batch_to_shopping_list from public, anon;
grant execute on function public.add_batch_to_shopping_list to authenticated;
