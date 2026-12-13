import { Link } from 'react-router'
import { useI18n } from '../i18n/I18nContext'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="page-title">{t.notFound.title}</h1>
      <Link to="/" className="link-action">
        {t.notFound.toPlanner}
      </Link>
    </div>
  )
}
