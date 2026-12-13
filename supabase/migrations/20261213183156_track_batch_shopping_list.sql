-- Remembers when the ingredients of a batch were put on the shopping list,
-- so they cannot be added twice. Looking at shopping_items is not enough:
-- checked-off items disappear after a day.
alter table public.batches add column added_to_shopping_list_at timestamptz;

update public.batches b
set added_to_shopping_list_at = b.created_at
where exists (select 1 from public.shopping_items s where s.batch_id = b.id);

-- Adds the ingredients of a batch, times its servings, to the shopping list.
-- Only once per batch.
create or replace function public.add_batch_to_shopping_list(p_batch_id uuid) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.batches
  set added_to_shopping_list_at = now()
  where id = p_batch_id and added_to_shopping_list_at is null;

  if not found then
    raise exception 'Batch % not found or already on the shopping list', p_batch_id;
  end if;

  insert into public.shopping_items (ingredient_id, amount, batch_id)
  select ri.ingredient_id, ri.amount_per_serving * b.servings, b.id
  from public.batches b
  join public.recipe_ingredients ri on ri.recipe_id = b.recipe_id
  where b.id = p_batch_id;
end;
$$;

-- Moves a batch that is not confirmed yet and changes its servings. Extra
-- servings become free containers; with fewer servings, free containers are
-- removed first, then the most recently scheduled ones. Shopping items of the
-- batch that are not checked off yet are scaled to the new servings; checked
-- ones are already bought and stay as they are.
create or replace function public.update_batch(
  p_batch_id uuid,
  p_cook_date date,
  p_servings integer
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  old_servings integer;
  current_count integer;
begin
  select servings into old_servings
  from public.batches
  where id = p_batch_id and confirmed_at is null
  for update;

  if not found then
    raise exception 'Batch % not found or already confirmed', p_batch_id;
  end if;

  update public.batches
  set cook_date = p_cook_date, servings = p_servings
  where id = p_batch_id;

  if p_servings <> old_servings then
    update public.shopping_items
    set amount = amount * p_servings / old_servings
    where batch_id = p_batch_id and checked_at is null and amount is not null;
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
