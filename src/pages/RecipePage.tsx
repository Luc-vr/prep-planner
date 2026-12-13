import { Link, useParams } from 'react-router'
import { Icon } from '../components/Icon'
import { formatQuantity } from '../domain/portions'
import { useRecipe } from '../lib/recipes'
import { RecipeActions } from '../recipes/RecipeActions'
import { RecipePhoto } from '../recipes/RecipePhoto'

/** One recipe: name, ingredients per serving and steps. */
export function RecipePage() {
  // The :id part of the route /recipes/:id. The route always has one.
  const { id = '' } = useParams()
  const { data: recipe, isPending, isError } = useRecipe(id)

  if (isPending) return <p className="text-print">Laden…</p>

  if (isError) {
    return (
      <p role="alert" className="error-text">
        Het recept kon niet worden geladen.
      </p>
    )
  }

  if (recipe === null) {
    return (
      <div className="space-y-2">
        <h1 className="page-title">Recept niet gevonden</h1>
        <Link to="/recipes" className="link-action">
          Naar de recepten
        </Link>
      </div>
    )
  }

  return (
    <article className="max-w-3xl space-y-5">
      <Link to="/recipes" className="link-action">
        <Icon name="arrow-left" size={16} strokeWidth={2.8} />
        Recepten
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-[2.5px] border-ink pb-2">
        {/* The name is the user's own writing, so it is in marker. */}
        <h1 className="font-marker text-5xl leading-none">{recipe.name}</h1>
        <div className="flex gap-2">
          {recipe.archivedAt === null && (
            <Link to={`/?plan=${recipe.id}`} className="btn btn-primary">
              Inplannen
            </Link>
          )}
          <Link to={`/recipes/${recipe.id}/edit`} className="btn">
            Bewerken
          </Link>
        </div>
      </div>
      <RecipePhoto
        path={recipe.photoPath}
        alt={recipe.name}
        className="max-h-80 w-full rounded-[2px] object-cover md:w-auto"
      />
      <p className="label-print">Ingevoerd voor {recipe.servings} porties</p>
      {recipe.archivedAt && <p className="font-bold text-print">Dit recept is gearchiveerd.</p>}

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">Ingrediënten per portie</h2>
        <ul className="max-w-md">
          {recipe.ingredients.map(({ ingredient, amountPerServing }) => (
            <li key={ingredient.id} className="flex gap-4 border-b-2 border-rule py-1.5 text-lg font-medium">
              <span className="w-24 shrink-0 text-right font-bold">{formatQuantity(amountPerServing, ingredient.unit)}</span>
              {ingredient.name}
            </li>
          ))}
        </ul>
      </section>

      {recipe.steps.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">Bereiding</h2>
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
