import { useState, type SubmitEvent } from 'react'
import { findIngredientByName } from '../domain/ingredients'
import { useI18n } from '../i18n/I18nContext'
import { useIngredients } from '../lib/ingredients'
import { useAddShoppingItem } from '../lib/shopping'

/**
 * Add an item. A name that matches an ingredient is linked to it, so it is
 * added up with the same ingredient; any other name stays free text.
 */
export function AddShoppingItemForm() {
  const { t } = useI18n()
  const { data: ingredients = [] } = useIngredients()
  const add = useAddShoppingItem()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')

  // Derived: only a known ingredient has a unit, so only then an amount.
  const ingredient = findIngredientByName(ingredients, name)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    add.mutate(
      {
        ingredientId: ingredient?.id ?? null,
        name: name.trim(),
        amount: ingredient && amount !== '' ? Number(amount) : null,
      },
      {
        onSuccess: () => {
          setName('')
          setAmount('')
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
      <input
        required
        list="shopping-suggestions"
        autoComplete="off"
        aria-label={t.shopping.item}
        placeholder={t.shopping.addPlaceholder}
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="field min-w-0 flex-1"
      />
      <datalist id="shopping-suggestions">
        {ingredients.map((option) => (
          <option key={option.id} value={option.name}>
            {t.units[option.unit]}
          </option>
        ))}
      </datalist>
      {ingredient && (
        <label className="flex items-center gap-1.5 font-semibold text-print">
          <input
            type="number"
            min={0.001}
            step="any"
            aria-label={t.common.amount}
            placeholder={t.shopping.howMuch}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="field w-24"
          />
          {t.units[ingredient.unit]}
        </label>
      )}
      <button type="submit" disabled={add.isPending} className="btn btn-primary">
        {t.shopping.add}
      </button>
      {add.isError && (
        <p role="alert" className="error-text">
          {t.shopping.addFailed}
        </p>
      )}
    </form>
  )
}
