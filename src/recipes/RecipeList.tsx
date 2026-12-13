import { Link } from 'react-router'
import type { RecipeSummary } from '../domain/recipes'
import { RecipePhoto } from './RecipePhoto'

interface RecipeListProps {
  recipes: RecipeSummary[]
}

/** A list of links to recipes. */
export function RecipeList({ recipes }: RecipeListProps) {
  return (
    <ul className="space-y-2">
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          <Link to={`/recipes/${recipe.id}`} className="flex items-center gap-3 underline">
            <RecipePhoto path={recipe.photoPath} alt="" className="h-12 w-12 rounded object-cover" />
            {recipe.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
