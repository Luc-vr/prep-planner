import { Link, useParams, useSearchParams } from 'react-router'
import { Icon } from '../components/Icon'
import { parseServings } from '../domain/portions'
import { useI18n } from '../i18n/I18nContext'
import { useRecipe } from '../lib/recipes'
import { KeepScreenOnToggle } from '../recipes/KeepScreenOnToggle'
import { RecipeActions } from '../recipes/RecipeActions'
import { RecipeIngredients } from '../recipes/RecipeIngredients'
import { RecipePhoto } from '../recipes/RecipePhoto'

/** One recipe: name, ingredients (scalable to any number of servings) and steps. */
export function RecipePage() {
  // The :id part of the route /recipes/:id. The route always has one.
  const { id = '' } = useParams()
  // ?servings=6 opens the recipe for that many servings, e.g. from a cooking day.
  const [searchParams] = useSearchParams()
  const initialServings = parseServings(searchParams.get('servings')) ?? undefined
  const { t } = useI18n()
  const { data: recipe, isPending, isError } = useRecipe(id)

  if (isPending) return <p className="text-print">{t.common.loading}</p>

  if (isError) {
    return (
      <p role="alert" className="error-text">
        {t.recipe.loadFailed}
      </p>
    )
  }

  if (recipe === null) {
    return (
      <div className="space-y-2">
        <h1 className="page-title">{t.recipe.notFound}</h1>
        <Link to="/recipes" className="link-action">
          {t.recipe.toRecipes}
        </Link>
      </div>
    )
  }

  return (
    <article className="max-w-3xl space-y-5">
      <Link to="/recipes" className="link-action">
        <Icon name="arrow-left" size={16} strokeWidth={2.8} />
        {t.recipes.title}
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-[2.5px] border-ink pb-2">
        {/* The name is the user's own writing, so it is in marker. */}
        <h1 className="font-marker text-5xl leading-none">{recipe.name}</h1>
        <div className="flex gap-2">
          {recipe.archivedAt === null && (
            <Link to={`/?plan=${recipe.id}`} className="btn btn-primary">
              {t.recipe.plan}
            </Link>
          )}
          <Link to={`/recipes/${recipe.id}/edit`} className="btn">
            {t.recipe.edit}
          </Link>
        </div>
      </div>
      <RecipePhoto
        path={recipe.photoPath}
        alt={recipe.name}
        className="max-h-80 w-full rounded-[2px] object-cover md:w-auto"
      />
      {recipe.archivedAt && <p className="font-bold text-print">{t.recipe.isArchived}</p>}
      <KeepScreenOnToggle />

      {/* key: a different recipe or ?servings= gets a fresh component, so the servings start over. */}
      <RecipeIngredients key={`${recipe.id}:${initialServings}`} recipe={recipe} initialServings={initialServings} />

      {recipe.steps.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">{t.recipe.steps}</h2>
          <ol className="max-w-[65ch] list-decimal space-y-2 pl-6 text-lg leading-snug font-medium marker:font-extrabold marker:text-print">
            {recipe.steps.map((step, index) => (
              // Steps have no id of their own; the list is read-only, so the index is a safe key.
              <li key={index}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      <RecipeActions recipe={recipe} />
    </article>
  )
}
