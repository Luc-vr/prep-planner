import { useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../components/Icon'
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">Recepten</h1>
        <Link to="/recipes/new" className="btn btn-primary">
          <Icon name="plus" size={16} strokeWidth={3} />
          Nieuw recept
        </Link>
      </div>

      <input
        type="search"
        aria-label="Zoek een recept"
        placeholder="Zoek een recept"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="field w-full max-w-xl"
      />

      {isPending ? (
        <p className="text-print">Laden…</p>
      ) : isError ? (
        <p role="alert" className="error-text">
          De recepten konden niet worden geladen.
        </p>
      ) : recipes.length === 0 ? (
        <p className="text-print">Je hebt nog geen recepten.</p>
      ) : (
        <>
          {found.length === 0 && <p className="text-print">Geen recepten gevonden.</p>}
          {active.length > 0 && <RecipeList recipes={active} />}

          {archived.length > 0 && (
            <section className="space-y-2 pt-4">
              <h2 className="text-lg font-extrabold tracking-[0.05em] uppercase">Gearchiveerd</h2>
              <RecipeList recipes={archived} />
            </section>
          )}
        </>
      )}
    </div>
  )
}
