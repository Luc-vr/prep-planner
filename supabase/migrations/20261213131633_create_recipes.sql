-- Every ingredient has one fixed unit that applies everywhere.
create type public.ingredient_unit as enum ('g', 'ml', 'piece');

-- The fixed ingredient list. Recipes and (later) the shopping list refer to it.
create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  unit public.ingredient_unit not null default 'g',
  created_at timestamptz not null default now()
);

-- "Ui" and "ui" are the same ingredient. Also serves as the index on user_id.
create unique index ingredients_user_id_name_key on public.ingredients (user_id, lower(name));

alter table public.ingredients enable row level security;

create policy "Users manage their own rows" on public.ingredients
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- A recipe. Amounts are stored per serving; servings is the number of
-- servings it was entered for, so the edit form can show those amounts again.
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  servings integer not null check (servings > 0),
  -- Path in Supabase Storage, not a URL: the bucket is private.
  photo_path text,
  -- null means active.
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.recipes enable row level security;

create policy "Users manage their own rows" on public.recipes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.recipes (user_id);

-- The ingredients of a recipe, with the amount for one serving.
create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  -- restrict: an ingredient that is used in a recipe cannot be deleted.
  ingredient_id uuid not null references public.ingredients (id) on delete restrict,
  -- numeric is exact, so 1 onion for 4 servings is stored as exactly 0.25.
  amount_per_serving numeric not null check (amount_per_serving > 0),
  -- The order in which the ingredients were entered.
  position integer not null,
  created_at timestamptz not null default now(),
  unique (recipe_id, ingredient_id),
  unique (recipe_id, position)
);

alter table public.recipe_ingredients enable row level security;

create policy "Users manage their own rows" on public.recipe_ingredients
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.recipe_ingredients (user_id);
-- Makes the restrict check fast when an ingredient is deleted.
create index on public.recipe_ingredients (ingredient_id);

-- The steps of a recipe, in a fixed order.
create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position integer not null,
  text text not null check (btrim(text) <> ''),
  created_at timestamptz not null default now(),
  unique (recipe_id, position)
);

alter table public.recipe_steps enable row level security;

create policy "Users manage their own rows" on public.recipe_steps
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create index on public.recipe_steps (user_id);
