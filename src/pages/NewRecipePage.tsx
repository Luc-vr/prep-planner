import { RecipeForm } from '../recipes/RecipeForm'

export function NewRecipePage() {
  return (
    <div className="space-y-4">
      <h1 className="page-title">Nieuw recept</h1>
      <RecipeForm />
    </div>
  )
}
