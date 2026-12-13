import { useState } from 'react'
import { shoppingListText, type ShoppingLine } from '../domain/shopping'
import { useI18n } from '../i18n/I18nContext'

interface ShareShoppingListButtonProps {
  lines: ShoppingLine[]
}

/**
 * Shares the unchecked items as text, for example to a chat app. Phones have
 * a share sheet (navigator.share); where there is none, the text is copied.
 */
export function ShareShoppingListButton({ lines }: ShareShoppingListButtonProps) {
  const { t, format } = useI18n()
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)

  async function share() {
    const text = shoppingListText(lines, format.quantity)
    setResult(null)
    try {
      // Feature detection: only browsers that can share have navigator.share,
      // although the TypeScript types say it is always there.
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: t.shopping.title, text })
      } else {
        await navigator.clipboard.writeText(text)
        setResult('copied')
      }
    } catch (error) {
      // Closing the share sheet without choosing an app is not an error.
      if (error instanceof DOMException && error.name === 'AbortError') return
      setResult('failed')
    }
  }

  return (
    <span className="flex items-center gap-3">
      {result && (
        <span role="status" className={result === 'failed' ? 'error-text' : 'text-sm text-print'}>
          {result === 'copied' ? t.shopping.copied : t.common.failed}
        </span>
      )}
      <button type="button" onClick={share} className="btn">
        {t.shopping.share}
      </button>
    </span>
  )
}
