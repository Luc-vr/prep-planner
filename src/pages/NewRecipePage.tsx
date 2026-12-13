import { RecipeForm } from '../recipes/RecipeForm'

export function NewRecipePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Nieuw recept</h1>
      <RecipeForm />
    </div>
  )
}
