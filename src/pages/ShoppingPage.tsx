import { Icon } from '../components/Icon'
import { formatQuantity } from '../domain/portions'
import { groupShoppingItems } from '../domain/shopping'
import { useDeleteShoppingItems, useSetChecked, useShoppingItems } from '../lib/shopping'
import { AddShoppingItemForm } from '../shopping/AddShoppingItemForm'

export function ShoppingPage() {
  const { data: items, isPending, isError } = useShoppingItems()
  const setChecked = useSetChecked()
  const remove = useDeleteShoppingItems()

  const lines = groupShoppingItems(items ?? [])

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="page-title">Boodschappen</h1>
      <AddShoppingItemForm />

      {isPending ? (
        <p className="text-print">Laden…</p>
      ) : isError ? (
        <p role="alert" className="error-text">
          De boodschappenlijst kon niet worden geladen.
        </p>
      ) : lines.length === 0 ? (
        <p className="text-print">De boodschappenlijst is leeg.</p>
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
                  <span className="text-lg font-bold">{formatQuantity(line.amount, line.unit)}</span>
                )}
                <span className="font-marker text-[1.4rem] leading-tight">{line.label}</span>
              </label>
              <button
                type="button"
                aria-label={`${line.label} verwijderen`}
                onClick={() => remove.mutate(line.itemIds)}
                className="btn btn-icon shrink-0 border-transparent bg-transparent text-print"
              >
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {(setChecked.isError || remove.isError) && (
        <p role="alert" className="error-text">
          Dat is niet gelukt.
        </p>
      )}
    </div>
  )
}
