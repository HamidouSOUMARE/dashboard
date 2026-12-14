import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Item, ItemEdit } from '../lib/items'
import { SortableItem } from './SortableItem'

interface ItemListProps {
  items: Item[]
  emptyMessage: string
  withPrice: boolean
  onMove: (activeId: string, overId: string) => void
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onCyclePriority: (id: string) => void
  onEdit: (id: string, edit: ItemEdit) => void
  transferTarget: string
  onTransfer: (id: string) => void
}

export function ItemList({ items, emptyMessage, onMove, ...itemHandlers }: ItemListProps) {
  const sensors = useSensors(
    // Petit seuil pour ne pas déclencher un drag sur un simple clic.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const titleOf = (id: string | number): string => items.find((item) => item.id === id)?.title ?? ''
  const positionOf = (id: string | number): number => items.findIndex((item) => item.id === id) + 1

  const announcements: Announcements = {
    onDragStart: ({ active }) => `« ${titleOf(active.id)} » saisi, position ${positionOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `« ${titleOf(active.id)} » au-dessus de la position ${positionOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `« ${titleOf(active.id)} » déposé en position ${positionOf(over.id)}.` : undefined,
    onDragCancel: ({ active }) => `Déplacement de « ${titleOf(active.id)} » annulé.`,
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onMove(String(active.id), String(over.id))
  }

  if (items.length === 0) {
    return (
      <div className="empty">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Appuyez sur Espace pour saisir l’élément, utilisez les flèches haut et bas pour le déplacer, Espace pour le déposer ou Échap pour annuler.',
        },
      }}
    >
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <ol className="list">
          {items.map((item, index) => (
            <SortableItem key={item.id} item={item} rank={index + 1} {...itemHandlers} />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  )
}
