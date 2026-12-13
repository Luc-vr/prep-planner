import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="page-title">Pagina niet gevonden</h1>
      <Link to="/" className="link-action">
        Naar de planner
      </Link>
    </div>
  )
}
