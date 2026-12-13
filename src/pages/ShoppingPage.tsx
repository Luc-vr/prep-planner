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
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Boodschappen</h1>
      <AddShoppingItemForm />

      {isPending ? (
        <p>Laden…</p>
      ) : isError ? (
        <p role="alert" className="text-red-600">
          De boodschappenlijst kon niet worden geladen.
        </p>
      ) : lines.length === 0 ? (
        <p>De boodschappenlijst is leeg.</p>
      ) : (
        <ul className="space-y-1">
          {lines.map((line) => (
            <li key={line.key} className="flex items-center gap-2">
              <label className={`flex flex-1 items-center gap-2 ${line.checked ? 'text-gray-400 line-through' : ''}`}>
                <input
                  type="checkbox"
                  checked={line.checked}
                  onChange={(e) => setChecked.mutate({ ids: line.itemIds, checked: e.target.checked })}
                />
                {line.amount !== null && line.unit && <span>{formatQuantity(line.amount, line.unit)}</span>}
                {line.label}
              </label>
              <button
                type="button"
                aria-label={`${line.label} verwijderen`}
                onClick={() => remove.mutate(line.itemIds)}
                className="px-2 text-gray-500"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {(setChecked.isError || remove.isError) && (
        <p role="alert" className="text-red-600">
          Dat is niet gelukt.
        </p>
      )}
    </div>
  )
}
