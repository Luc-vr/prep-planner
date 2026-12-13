import { useState } from 'react'
import { Link } from 'react-router'
import { searchRecipes } from '../domain/recipes'
import { useRecipes } from '../lib/recipes'
import { RecipeList } from '../recipes/RecipeList'

export function RecipesPage() {
  const { data: recipes, isPending, isError } = useRecipes()
  const [search, setSearch] = useState('')

  // Derived on every render from the query data and the search text.
  const found = searchRecipes(recipes ?? [], search)
  const active = found.filter((recipe) => recipe.archivedAt === null)
  const archived = found.filter((recipe) => recipe.archivedAt !== null)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Recepten</h1>
        <Link to="/recipes/new" className="underline">
          Nieuw recept
        </Link>
      </div>

      <input
        type="search"
        aria-label="Zoek een recept"
        placeholder="Zoek een recept"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full rounded border px-2 py-1"
      />

      {isPending ? (
        <p>Laden…</p>
      ) : isError ? (
        <p role="alert" className="text-red-600">
          De recepten konden niet worden geladen.
        </p>
      ) : recipes.length === 0 ? (
        <p>Je hebt nog geen recepten.</p>
      ) : (
        <>
          {found.length === 0 && <p>Geen recepten gevonden.</p>}
          {active.length > 0 && <RecipeList recipes={active} />}

          {archived.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-lg font-semibold">Gearchiveerd</h2>
              <RecipeList recipes={archived} />
            </section>
          )}
        </>
      )}
    </div>
  )
}
