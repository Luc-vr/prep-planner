import { useNavigate } from 'react-router'
import type { Recipe } from '../domain/recipes'
import { useI18n } from '../i18n/I18nContext'
import { RecipeInUseError, useDeleteRecipe, useSetRecipeArchived } from '../lib/recipes'

interface RecipeActionsProps {
  recipe: Recipe
}

/** Archive, restore and delete buttons for a recipe. */
export function RecipeActions({ recipe }: RecipeActionsProps) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const setArchived = useSetRecipeArchived()
  const deleteRecipe = useDeleteRecipe()
  const isArchived = recipe.archivedAt !== null

  function handleDelete() {
    if (!window.confirm(t.recipe.confirmDelete(recipe.name))) return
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
          {isArchived ? t.recipe.restore : t.recipe.archive}
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteRecipe.isPending}
          className="link-action text-alert"
        >
          {t.recipe.delete}
        </button>
      </div>
      {setArchived.isError && (
        <p role="alert" className="error-text">
          {t.recipe.archiveFailed}
        </p>
      )}
      {deleteRecipe.isError && (
        <p role="alert" className="error-text">
          {deleteRecipe.error instanceof RecipeInUseError
            ? t.recipe.inUse
            : t.recipe.deleteFailed}
        </p>
      )}
    </div>
  )
}
