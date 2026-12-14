export type Priority = 'high' | 'medium' | 'low'

export type ListKind = 'tasks' | 'shopping'

export interface Item {
  id: string
  title: string
  done: boolean
  priority: Priority
  /** Prix estimé en euros, utilisé seulement pour les achats. */
  price?: number
  createdAt: number
}

export interface NewItemInput {
  title: string
  priority: Priority
  price?: number
}

export const PRIORITIES: readonly Priority[] = ['high', 'medium', 'low']

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'Haute',
  medium: 'Moyenne',
  low: 'Basse',
}

const MAX_TITLE_LENGTH = 200

/** Crée un élément validé, ou renvoie null si l'entrée est invalide. */
export function createItem(input: NewItemInput, id: string, now: number): Item | null {
  const title = input.title.trim().slice(0, MAX_TITLE_LENGTH)
  if (title.length === 0) return null
  const price =
    input.price !== undefined && Number.isFinite(input.price) && input.price >= 0
      ? Math.round(input.price * 100) / 100
      : undefined
  return { id, title, done: false, priority: input.priority, price, createdAt: now }
}

/**
 * Ajoute un élément à la fin de son niveau de priorité, pour que la liste
 * reste triée de la plus haute à la plus basse priorité.
 */
export function insertByPriority(items: readonly Item[], item: Item): Item[] {
  const rank = PRIORITIES.indexOf(item.priority)
  const index = items.findIndex((other) => PRIORITIES.indexOf(other.priority) > rank)
  if (index === -1) return [...items, item]
  return [...items.slice(0, index), item, ...items.slice(index)]
}

/** Déplace l'élément `activeId` à la position de `overId`. */
export function moveItem(items: readonly Item[], activeId: string, overId: string): Item[] {
  const from = items.findIndex((item) => item.id === activeId)
  const to = items.findIndex((item) => item.id === overId)
  if (from === -1 || to === -1 || from === to) return [...items]
  const next = [...items]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

export function toggleItem(items: readonly Item[], id: string): Item[] {
  return items.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
}

export function removeItem(items: readonly Item[], id: string): Item[] {
  return items.filter((item) => item.id !== id)
}

export function cyclePriority(items: readonly Item[], id: string): Item[] {
  return items.map((item) => {
    if (item.id !== id) return item
    const next = PRIORITIES[(PRIORITIES.indexOf(item.priority) + 1) % PRIORITIES.length]
    return { ...item, priority: next }
  })
}

export function clearDone(items: readonly Item[]): Item[] {
  return items.filter((item) => !item.done)
}

/** Total des prix des achats non cochés. */
export function remainingTotal(items: readonly Item[]): number {
  const cents = items.reduce(
    (sum, item) => (item.done || item.price === undefined ? sum : sum + Math.round(item.price * 100)),
    0,
  )
  return cents / 100
}

function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && (PRIORITIES as readonly string[]).includes(value)
}

/** Valide des données lues depuis le stockage et ignore les entrées corrompues. */
export function parseItems(raw: unknown): Item[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((entry: unknown): Item[] => {
    if (typeof entry !== 'object' || entry === null) return []
    const e = entry as Record<string, unknown>
    if (typeof e.id !== 'string' || typeof e.title !== 'string' || e.title.trim() === '') return []
    return [
      {
        id: e.id,
        title: e.title.slice(0, MAX_TITLE_LENGTH),
        done: e.done === true,
        priority: isPriority(e.priority) ? e.priority : 'medium',
        price: typeof e.price === 'number' && Number.isFinite(e.price) && e.price >= 0 ? e.price : undefined,
        createdAt: typeof e.createdAt === 'number' ? e.createdAt : 0,
      },
    ]
  })
}
