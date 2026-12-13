import { Icon } from '../components/Icon'
import { groupShoppingItems } from '../domain/shopping'
import { useI18n } from '../i18n/I18nContext'
import { useDeleteShoppingItems, useSetChecked, useShoppingItems } from '../lib/shopping'
import { AddShoppingItemForm } from '../shopping/AddShoppingItemForm'
import { ShareShoppingListButton } from '../shopping/ShareShoppingListButton'

export function ShoppingPage() {
  const { t, format } = useI18n()
  const { data: items, isPending, isError } = useShoppingItems()
  const setChecked = useSetChecked()
  const remove = useDeleteShoppingItems()

  const lines = groupShoppingItems(items ?? [])
  // Derived from the lines on every render; no state of its own needed.
  const checkedIds = lines.filter((line) => line.checked).flatMap((line) => line.itemIds)

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">{t.shopping.title}</h1>
        {lines.some((line) => !line.checked) && <ShareShoppingListButton lines={lines} />}
      </div>
      <AddShoppingItemForm />

      {isPending ? (
        <p className="text-print">{t.common.loading}</p>
      ) : isError ? (
        <p role="alert" className="error-text">
          {t.shopping.loadFailed}
        </p>
      ) : lines.length === 0 ? (
        <p className="text-print">{t.shopping.empty}</p>
      ) : (
        <ul className="border-t-[2.5px] border-ink">
          {lines.map((line) => (
            <li key={line.key} className="flex items-center gap-2 border-b-2 border-rule">
              <label
                // Checked off: half-wiped and struck through, like marker on a whiteboard.
                className={`flex min-h-12 flex-1 cursor-pointer items-baseline gap-3 py-1.5 ${line.checked ? 'text-wiped line-through' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={line.checked}
                  onChange={(e) => setChecked.mutate({ ids: line.itemIds, checked: e.target.checked })}
                  className="shrink-0 self-center"
                />
                {line.amount !== null && line.unit && (
                  <span className="text-lg font-bold">{format.quantity(line.amount, line.unit)}</span>
                )}
                <span className="font-marker text-[1.4rem] leading-tight">{line.label}</span>
              </label>
              <button
                type="button"
                aria-label={t.shopping.deleteItem(line.label)}
                onClick={() => remove.mutate(line.itemIds)}
                className="btn btn-icon shrink-0 border-transparent bg-transparent text-print"
              >
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {checkedIds.length > 0 && (
        <button type="button" onClick={() => remove.mutate(checkedIds)} className="link-action">
          {t.shopping.clearChecked}
        </button>
      )}
      {(setChecked.isError || remove.isError) && (
        <p role="alert" className="error-text">
          {t.common.failed}
        </p>
      )}
    </div>
  )
}
