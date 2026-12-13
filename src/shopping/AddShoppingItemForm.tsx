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
        className="min-w-0 flex-1 rounded border px-2 py-1"
      />
      <datalist id="shopping-suggestions">
        {ingredients.map((option) => (
          <option key={option.id} value={option.name}>
            {unitLabels[option.unit]}
          </option>
        ))}
      </datalist>
      {ingredient && (
        <label className="flex items-center gap-1">
          <input
            type="number"
            min={0.001}
            step="any"
            aria-label="Hoeveelheid"
            placeholder="Hoeveel"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-24 rounded border px-2 py-1"
          />
          {unitLabels[ingredient.unit]}
        </label>
      )}
      <button type="submit" disabled={add.isPending} className="rounded border px-3 py-1 disabled:opacity-50">
        Toevoegen
      </button>
      {add.isError && (
        <p role="alert" className="text-red-600">
          Toevoegen is niet gelukt.
        </p>
      )}
    </form>
  )
}
