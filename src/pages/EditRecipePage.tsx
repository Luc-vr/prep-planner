import { useParams } from 'react-router'
import { useRecipe } from '../lib/recipes'
import { RecipeForm } from '../recipes/RecipeForm'
import { NotFoundPage } from './NotFoundPage'

export function EditRecipePage() {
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
  if (recipe === null) return <NotFoundPage />

  return (
    <div className="space-y-4">
      <h1 className="page-title">Recept bewerken</h1>
      {/* key: a different recipe gets a fresh form with its own initial state. */}
      <RecipeForm key={recipe.id} recipe={recipe} />
    </div>
  )
}
