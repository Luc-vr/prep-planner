-- This project does not grant new tables to the API roles automatically, so
-- the app (role authenticated) could not reach any table. Grant access
-- explicitly; RLS still limits every statement to the user's own rows.
-- anon (signed out) gets nothing.
grant select, insert, update, delete on table
  public.meal_slots,
  public.ingredients,
  public.recipes,
  public.recipe_ingredients,
  public.recipe_steps
to authenticated;
