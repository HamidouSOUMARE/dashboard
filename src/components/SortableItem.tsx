import { useEffect, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { PRIORITY_LABELS, parsePriceInput, type Item, type ItemEdit } from '../lib/items'
import { formatPrice } from '../lib/format'

interface SortableItemProps {
  item: Item
  rank: number
  withPrice: boolean
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onCyclePriority: (id: string) => void
  onEdit: (id: string, edit: ItemEdit) => void
  /** Nom de l'autre liste, par exemple « Achats ». */
  transferTarget: string
  onTransfer: (id: string) => void
}

function priceToInput(price: number | undefined): string {
  return price === undefined ? '' : String(price).replace('.', ',')
}

export function SortableItem({
  item,
  rank,
  withPrice,
  onToggle,
  onRemove,
  onCyclePriority,
  onEdit,
  transferTarget,
  onTransfer,
}: SortableItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })

  const [editing, setEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(item.title)
  const [draftPrice, setDraftPrice] = useState(priceToInput(item.price))
  const titleButton = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  // Après une validation au clavier, rend le focus au texte pour ne pas perdre sa place.
  useEffect(() => {
    if (!editing && restoreFocus.current) {
      restoreFocus.current = false
      titleButton.current?.focus()
    }
  }, [editing])

  const startEditing = () => {
    setDraftTitle(item.title)
    setDraftPrice(priceToInput(item.price))
    setEditing(true)
  }

  const commit = () => {
    if (draftTitle.trim() !== '') {
      onEdit(item.id, { title: draftTitle, price: withPrice ? parsePriceInput(draftPrice) : item.price })
    }
    setEditing(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    restoreFocus.current = true
    commit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    restoreFocus.current = true
    setEditing(false)
  }

  // Enregistre quand le focus quitte complètement le formulaire (clic ailleurs).
  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    if (editing && !event.currentTarget.contains(event.relatedTarget)) commit()
  }

  const className = ['item', item.done && 'item--done', isDragging && 'item--dragging', editing && 'item--editing']
    .filter(Boolean)
    .join(' ')

  return (
    <li
      ref={setNodeRef}
      className={className}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="item__handle"
        aria-label={`Déplacer « ${item.title} »`}
        {...attributes}
        {...listeners}
      >
        <svg width="12" height="18" viewBox="0 0 12 18" fill="currentColor" aria-hidden="true">
          <circle cx="3" cy="3" r="1.5" />
          <circle cx="9" cy="3" r="1.5" />
          <circle cx="3" cy="9" r="1.5" />
          <circle cx="9" cy="9" r="1.5" />
          <circle cx="3" cy="15" r="1.5" />
          <circle cx="9" cy="15" r="1.5" />
        </svg>
      </button>
      <span className="item__rank" aria-hidden="true">
        {rank}
      </span>
      <input
        type="checkbox"
        className="item__check"
        checked={item.done}
        onChange={() => onToggle(item.id)}
        aria-label={`Marquer « ${item.title} » comme ${item.done ? 'non fait' : 'fait'}`}
      />

      {editing ? (
        <form className="item__edit" onSubmit={handleSubmit} onKeyDown={handleKeyDown} onBlur={handleBlur}>
          <input
            className="field item__edit-title"
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            aria-label="Modifier l’intitulé"
            maxLength={200}
            autoComplete="off"
            autoFocus
          />
          {withPrice && (
            <input
              className="field item__edit-price"
              value={draftPrice}
              onChange={(event) => setDraftPrice(event.target.value)}
              aria-label="Modifier le prix en euros"
              placeholder="Prix €"
              inputMode="decimal"
            />
          )}
          {/* Permet de valider avec Entrée depuis n'importe quel champ. */}
          <button type="submit" className="visually-hidden" tabIndex={-1}>
            Enregistrer
          </button>
        </form>
      ) : (
        <>
          <button
            ref={titleButton}
            type="button"
            className="item__title"
            onClick={startEditing}
            title="Cliquer pour modifier"
          >
            <span className="visually-hidden">Modifier : </span>
            {item.title}
          </button>
          {item.price !== undefined && <span className="item__price">{formatPrice(item.price)}</span>}
        </>
      )}

      <button
        type="button"
        className={`prio prio--${item.priority}`}
        onClick={() => onCyclePriority(item.id)}
        title="Cliquer pour changer la priorité"
        aria-label={`Priorité ${PRIORITY_LABELS[item.priority]}, changer`}
      >
        {PRIORITY_LABELS[item.priority]}
      </button>
      <button
        type="button"
        className="item__transfer"
        onClick={() => onTransfer(item.id)}
        title={`Déplacer vers ${transferTarget}`}
        aria-label={`Déplacer « ${item.title} » vers ${transferTarget}`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3" />
        </svg>
      </button>
      <button
        type="button"
        className="item__delete"
        onClick={() => onRemove(item.id)}
        aria-label={`Supprimer « ${item.title} »`}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M2 2l10 10M12 2L2 12" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  )
}
