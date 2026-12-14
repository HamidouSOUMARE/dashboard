import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { PRIORITY_LABELS, type Item } from '../lib/items'
import { formatPrice } from '../lib/format'

interface SortableItemProps {
  item: Item
  rank: number
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onCyclePriority: (id: string) => void
}

export function SortableItem({ item, rank, onToggle, onRemove, onCyclePriority }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })

  const className = ['item', item.done && 'item--done', isDragging && 'item--dragging']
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
      <span className="item__title">{item.title}</span>
      {item.price !== undefined && <span className="item__price">{formatPrice(item.price)}</span>}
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
