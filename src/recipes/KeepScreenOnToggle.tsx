import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { canKeepScreenOn, useWakeLock } from '../ui/useWakeLock'

/**
 * A switch that keeps the screen on while you cook from the recipe. Off by
 * default, and off again when you leave the page: the state lives in this
 * component, so it goes away when the component unmounts.
 */
export function KeepScreenOnToggle() {
  const { t } = useI18n()
  const [on, setOn] = useState(false)
  // Hooks are always called, also when the browser cannot keep the screen on;
  // the hook itself then does nothing.
  useWakeLock(on)

  if (!canKeepScreenOn) return null

  return (
    <label className="flex min-h-10 items-center gap-2 font-medium">
      <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} />
      {t.recipe.keepScreenOn}
    </label>
  )
}
