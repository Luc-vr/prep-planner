-- Saves a recipe with its ingredients and steps in one transaction: either
-- everything is saved or nothing is.
--
-- p_ingredients is a JSON array of { name, unit, amount_per_serving }, in
-- display order. An ingredient is looked up by name (case-insensitive) and
-- created on the spot when it does not exist yet.
-- p_steps is the list of step texts, in order.
-- p_recipe_id is null for a new recipe. Returns the id of the saved recipe.
--
-- security invoker: the function runs with the rights of the signed-in user,
-- so Row Level Security still applies to every statement.
create function public.save_recipe(
  p_name text,
  p_servings integer,
  p_ingredients jsonb,
  p_steps text[],
  p_recipe_id uuid default null
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
  item jsonb;
  item_position integer := 0;
  item_name text;
  item_unit public.ingredient_unit;
  found_id uuid;
  found_unit public.ingredient_unit;
begin
  if jsonb_array_length(p_ingredients) = 0 then
    raise exception 'A recipe needs at least one ingredient';
  end if;

  if p_recipe_id is null then
    insert into public.recipes (name, servings)
    values (btrim(p_name), p_servings)
    returning id into saved_id;
  else
    update public.recipes
    set name = btrim(p_name), servings = p_servings
    where id = p_recipe_id
    returning id into saved_id;

    if saved_id is null then
      raise exception 'Recipe % not found', p_recipe_id;
    end if;

    -- Replace the ingredients and steps instead of matching them one by one.
    delete from public.recipe_ingredients where recipe_id = saved_id;
    delete from public.recipe_steps where recipe_id = saved_id;
  end if;

  for item in select value from jsonb_array_elements(p_ingredients) loop
    item_position := item_position + 1;
    item_name := btrim(item ->> 'name');
    item_unit := (item ->> 'unit')::public.ingredient_unit;

    -- RLS limits this to the user's own ingredients.
    select id, unit into found_id, found_unit
    from public.ingredients
    where lower(name) = lower(item_name);

    if found_id is null then
      insert into public.ingredients (name, unit)
      values (item_name, item_unit)
      returning id into found_id;
    elsif found_unit <> item_unit then
      raise exception 'Ingredient "%" has unit %, not %', item_name, found_unit, item_unit;
    end if;

    insert into public.recipe_ingredients (recipe_id, ingredient_id, amount_per_serving, position)
    values (saved_id, found_id, (item ->> 'amount_per_serving')::numeric, item_position);
  end loop;

  insert into public.recipe_steps (recipe_id, position, text)
  select saved_id, step.position, btrim(step.text)
  from unnest(p_steps) with ordinality as step (text, position);

  return saved_id;
end;
$$;

-- Only signed-in users may call it.
revoke execute on function public.save_recipe from public, anon;
grant execute on function public.save_recipe to authenticated;
