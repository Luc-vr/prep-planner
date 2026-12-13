import { useParams } from 'react-router'
import { useI18n } from '../i18n/I18nContext'
import { useRecipe } from '../lib/recipes'
import { RecipeForm } from '../recipes/RecipeForm'
import { NotFoundPage } from './NotFoundPage'

export function EditRecipePage() {
  const { t } = useI18n()
  const { id = '' } = useParams()
  const { data: recipe, isPending, isError } = useRecipe(id)

  if (isPending) return <p className="text-print">{t.common.loading}</p>
  if (isError) {
    return (
      <p role="alert" className="error-text">
        {t.recipe.loadFailed}
      </p>
    )
  }
  if (recipe === null) return <NotFoundPage />

  return (
    <div className="space-y-4">
      <h1 className="page-title">{t.recipeForm.editTitle}</h1>
      {/* key: a different recipe gets a fresh form with its own initial state. */}
      <RecipeForm key={recipe.id} recipe={recipe} />
    </div>
  )
}
