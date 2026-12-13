import { useNavigate } from 'react-router'
import type { Recipe } from '../domain/recipes'
import { RecipeInUseError, useDeleteRecipe, useSetRecipeArchived } from '../lib/recipes'

interface RecipeActionsProps {
  recipe: Recipe
}

/** Archive, restore and delete buttons for a recipe. */
export function RecipeActions({ recipe }: RecipeActionsProps) {
  const navigate = useNavigate()
  const setArchived = useSetRecipeArchived()
  const deleteRecipe = useDeleteRecipe()
  const isArchived = recipe.archivedAt !== null

  function handleDelete() {
    if (!window.confirm(`${recipe.name} definitief verwijderen?`)) return
    deleteRecipe.mutate(recipe, { onSuccess: () => navigate('/recipes') })
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-x-5 border-t-2 border-rule pt-3">
        <button
          type="button"
          onClick={() => setArchived.mutate({ id: recipe.id, archived: !isArchived })}
          disabled={setArchived.isPending}
          className="link-action"
        >
          {isArchived ? 'Terugzetten uit archief' : 'Archiveren'}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteRecipe.isPending}
          className="link-action text-alert"
        >
          Verwijderen
        </button>
      </div>
      {setArchived.isError && (
        <p role="alert" className="error-text">
          Archiveren is niet gelukt.
        </p>
      )}
      {deleteRecipe.isError && (
        <p role="alert" className="error-text">
          {deleteRecipe.error instanceof RecipeInUseError
            ? 'Dit recept is al gepland of gekookt. Je kunt het alleen archiveren.'
            : 'Verwijderen is niet gelukt.'}
        </p>
      )}
    </div>
  )
}
