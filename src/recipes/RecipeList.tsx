import { Link } from 'react-router'
import type { RecipeSummary } from '../domain/recipes'

interface RecipeListProps {
  recipes: RecipeSummary[]
}

/** A list of links to recipes. */
export function RecipeList({ recipes }: RecipeListProps) {
  return (
    <ul className="space-y-1">
      {recipes.map((recipe) => (
        <li key={recipe.id}>
          <Link to={`/recipes/${recipe.id}`} className="underline">
            {recipe.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
