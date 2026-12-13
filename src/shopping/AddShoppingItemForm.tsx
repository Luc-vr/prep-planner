import { useState, type SubmitEvent } from 'react'
import { findIngredientByName } from '../domain/ingredients'
import { useIngredients } from '../lib/ingredients'
import { useAddShoppingItem } from '../lib/shopping'
import { unitLabels } from '../ui/labels'

/**
 * Add an item. A name that matches an ingredient is linked to it, so it is
 * added up with the same ingredient; any other name stays free text.
 */
export function AddShoppingItemForm() {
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
        aria-label="Item"
        placeholder="Item toevoegen"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="field min-w-0 flex-1"
      />
      <datalist id="shopping-suggestions">
        {ingredients.map((option) => (
          <option key={option.id} value={option.name}>
            {unitLabels[option.unit]}
          </option>
        ))}
      </datalist>
      {ingredient && (
        <label className="flex items-center gap-1.5 font-semibold text-print">
          <input
            type="number"
            min={0.001}
            step="any"
            aria-label="Hoeveelheid"
            placeholder="Hoeveel"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="field w-24"
          />
          {unitLabels[ingredient.unit]}
        </label>
      )}
      <button type="submit" disabled={add.isPending} className="btn btn-primary">
        Toevoegen
      </button>
      {add.isError && (
        <p role="alert" className="error-text">
          Toevoegen is niet gelukt.
        </p>
      )}
    </form>
  )
}
