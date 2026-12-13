import { Link } from 'react-router'

export function RecipesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Recepten</h1>
      <Link to="/recipes/new" className="underline">
        Nieuw recept
      </Link>
    </div>
  )
}
