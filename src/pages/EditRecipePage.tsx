import { useParams } from 'react-router'
import { useRecipe } from '../lib/recipes'
import { RecipeForm } from '../recipes/RecipeForm'
import { NotFoundPage } from './NotFoundPage'

export function EditRecipePage() {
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
  if (recipe === null) return <NotFoundPage />

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Recept bewerken</h1>
      {/* key: a different recipe gets a fresh form with its own initial state. */}
      <RecipeForm key={recipe.id} recipe={recipe} />
    </div>
  )
}
