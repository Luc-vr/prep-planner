import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">Pagina niet gevonden</h1>
      <Link to="/" className="text-sm text-gray-600 underline">
        Naar de planner
      </Link>
    </div>
  )
}
