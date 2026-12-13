import { useI18n } from '../i18n/I18nContext'
import { RecipeForm } from '../recipes/RecipeForm'

export function NewRecipePage() {
  const { t } = useI18n()
  return (
    <div className="space-y-4">
      <h1 className="page-title">{t.recipeForm.newTitle}</h1>
      <RecipeForm />
    </div>
  )
}
