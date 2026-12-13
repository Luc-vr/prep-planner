import { Link } from 'react-router'
import type { RecipeSummary } from '../domain/recipes'
import { RecipePhoto } from './RecipePhoto'

interface RecipeListProps {
  recipes: RecipeSummary[]
}

/** A list of links to recipes, their names written in marker. */
export function RecipeList({ recipes }: RecipeListProps) {
  return (
    <ul className="grid border-t-[2.5px] border-ink md:grid-cols-2 md:gap-x-10 xl:grid-cols-3">
      {recipes.map((recipe) => (
        <li key={recipe.id} className="border-b-2 border-rule">
          <Link
            to={`/recipes/${recipe.id}`}
            className="flex min-h-16 items-center gap-3 py-2 decoration-tape decoration-2 underline-offset-4 hover:underline"
          >
            <RecipePhoto path={recipe.photoPath} alt="" className="size-12 shrink-0 rounded-[2px] object-cover" />
            <span className="font-marker text-[1.45rem] leading-tight">{recipe.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
