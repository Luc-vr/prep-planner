-- Tablespoon and teaspoon as fixed ingredient units, for ingredients such as
-- spices, oil and sauces that recipes measure in spoons. Like every unit, the
-- unit of an ingredient applies everywhere: recipes, stock and shopping list.
alter type public.ingredient_unit add value if not exists 'tbsp';
alter type public.ingredient_unit add value if not exists 'tsp';
