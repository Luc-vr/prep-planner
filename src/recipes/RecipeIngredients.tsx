import { useState } from 'react'
import { Icon } from '../components/Icon'
import { forServings } from '../domain/portions'
import type { Recipe } from '../domain/recipes'
import { useI18n } from '../i18n/I18nContext'

interface RecipeIngredientsProps {
  recipe: Recipe
  /** Start at this number of servings instead of the one the recipe was entered for. */
  initialServings?: number
}

/**
 * The ingredient list of a recipe, scaled to a number of servings you can
 * change. It starts at the servings the recipe was entered for, unless told
 * otherwise. The chosen number is only for viewing and is not saved.
 */
export function RecipeIngredients({ recipe, initialServings }: RecipeIngredientsProps) {
  const { t, format } = useI18n()
  // The prop only sets the starting value: later changes to it are ignored,
  // which is why the parent gives this component a new key when it changes.
  const [servings, setServings] = useState(initialServings ?? recipe.servings)

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">{t.recipe.ingredients}</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-icon"
            aria-label={t.recipe.fewerServings}
            // A recipe needs at least one serving, so stop at 1.
            disabled={servings <= 1}
            onClick={() => setServings((current) => current - 1)}
          >
            <Icon name="minus" strokeWidth={2.8} />
          </button>
          {/* aria-live makes a screen reader announce the new number after a click. */}
          <p aria-live="polite" className="min-w-24 text-center text-lg font-bold">
            {t.common.servingCount(servings)}
          </p>
          <button
            type="button"
            className="btn btn-icon"
            aria-label={t.recipe.moreServings}
            onClick={() => setServings((current) => current + 1)}
          >
            <Icon name="plus" strokeWidth={2.8} />
          </button>
        </div>
      </div>
      <ul className="max-w-md">
        {recipe.ingredients.map(({ ingredient, amountPerServing }) => (
          <li key={ingredient.id} className="flex gap-4 border-b-2 border-rule py-1.5 text-lg font-medium">
            <span className="w-24 shrink-0 text-right font-bold">
              {format.quantity(forServings(amountPerServing, servings), ingredient.unit)}
            </span>
            {ingredient.name}
          </li>
        ))}
      </ul>
    </section>
  )
}
