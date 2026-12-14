import { useState, type FormEvent } from 'react'
import { PRIORITIES, PRIORITY_LABELS, type NewItemInput, type Priority } from '../lib/items'

interface ItemFormProps {
  withPrice: boolean
  placeholder: string
  onAdd: (input: NewItemInput) => void
}

export function ItemForm({ withPrice, placeholder, onAdd }: ItemFormProps) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [price, setPrice] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (title.trim() === '') return
    const parsedPrice = Number.parseFloat(price.replace(',', '.'))
    onAdd({
      title,
      priority,
      price: withPrice && price.trim() !== '' && Number.isFinite(parsedPrice) ? parsedPrice : undefined,
    })
    setTitle('')
    setPrice('')
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="item-title">
        Intitulé
      </label>
      <input
        id="item-title"
        className="field form__title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder={placeholder}
        maxLength={200}
        autoComplete="off"
        autoFocus
      />
      {withPrice && (
        <>
          <label className="visually-hidden" htmlFor="item-price">
            Prix estimé en euros
          </label>
          <input
            id="item-price"
            className="field form__price"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="Prix €"
            inputMode="decimal"
            pattern="[0-9]*[.,]?[0-9]{0,2}"
            title="Un montant, par exemple 12,50"
          />
        </>
      )}
      <label className="visually-hidden" htmlFor="item-priority">
        Priorité
      </label>
      <select
        id="item-priority"
        className="field"
        value={priority}
        onChange={(event) => setPriority(event.target.value as Priority)}
      >
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {PRIORITY_LABELS[p]}
          </option>
        ))}
      </select>
      <button className="button" type="submit" disabled={title.trim() === ''}>
        Ajouter
      </button>
    </form>
  )
}
