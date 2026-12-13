import { Link, useParams } from 'react-router'
import { formatQuantity } from '../domain/portions'
import { useRecipe } from '../lib/recipes'
import { RecipeActions } from '../recipes/RecipeActions'
import { RecipePhoto } from '../recipes/RecipePhoto'

/** One recipe: name, ingredients per serving and steps. */
export function RecipePage() {
  // The :id part of the route /recipes/:id. The route always has one.
  const { id = '' } = useParams()
  const { data: recipe, isPending, isError } = useRecipe(id)

  if (isPending) return <p>Laden…</p>

  if (isError) {
    return (
      <p role="alert" className="text-red-600">
        Het recept kon niet worden geladen.
      </p>
    )
  }

  if (recipe === null) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Recept niet gevonden</h1>
        <Link to="/recipes" className="underline">
          Naar de recepten
        </Link>
      </div>
    )
  }

  return (
    <article className="space-y-4">
      <Link to="/recipes" className="underline">
        ← Recepten
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{recipe.name}</h1>
        <div className="flex gap-4">
          {recipe.archivedAt === null && (
            <Link to={`/?plan=${recipe.id}`} className="underline">
              Inplannen
            </Link>
          )}
          <Link to={`/recipes/${recipe.id}/edit`} className="underline">
            Bewerken
          </Link>
        </div>
      </div>
      <RecipePhoto path={recipe.photoPath} alt={recipe.name} className="max-h-80 rounded object-cover" />
      <p>Ingevoerd voor {recipe.servings} porties.</p>
      {recipe.archivedAt && <p>Dit recept is gearchiveerd.</p>}

      <section className="space-y-1">
        <h2 className="text-lg font-semibold">Ingrediënten per portie</h2>
        <ul>
          {recipe.ingredients.map(({ ingredient, amountPerServing }) => (
            <li key={ingredient.id}>
              {formatQuantity(amountPerServing, ingredient.unit)} {ingredient.name}
            </li>
          ))}
        </ul>
      </section>

      {recipe.steps.length > 0 && (
        <section className="space-y-1">
          <h2 className="text-lg font-semibold">Bereiding</h2>
          <ol className="list-decimal space-y-1 pl-6">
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
