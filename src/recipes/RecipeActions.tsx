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
      <div className="flex flex-wrap gap-4">
        <button
          type="button"
          onClick={() => setArchived.mutate({ id: recipe.id, archived: !isArchived })}
          disabled={setArchived.isPending}
          className="underline disabled:opacity-50"
        >
          {isArchived ? 'Terugzetten uit archief' : 'Archiveren'}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteRecipe.isPending}
          className="text-red-600 underline disabled:opacity-50"
        >
          Verwijderen
        </button>
      </div>
      {setArchived.isError && (
        <p role="alert" className="text-red-600">
          Archiveren is niet gelukt.
        </p>
      )}
      {deleteRecipe.isError && (
        <p role="alert" className="text-red-600">
          {deleteRecipe.error instanceof RecipeInUseError
            ? 'Dit recept is al gepland of gekookt. Je kunt het alleen archiveren.'
            : 'Verwijderen is niet gelukt.'}
        </p>
      )}
    </div>
  )
}
