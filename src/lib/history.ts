import { insertByPriority, type Item } from './items'

/** Nombre maximum d'entrées conservées, pour ne pas saturer le stockage. */
export const MAX_HISTORY = 500

export interface HistoryDay {
  /** Minuit (heure locale) du jour concerné, en millisecondes. */
  dayStart: number
  entries: Item[]
}

/**
 * Inscrit une tâche faite en tête de l'historique. Si elle y figurait déjà
 * (cochée, décochée puis recochée), l'ancienne entrée est remplacée.
 */
export function logCompletion(history: readonly Item[], item: Item, now: number): Item[] {
  const entry: Item = { ...item, done: true, completedAt: now }
  return [entry, ...history.filter((other) => other.id !== item.id)].slice(0, MAX_HISTORY)
}

/**
 * Remet une tâche de l'historique dans la liste : décochée si elle y est
 * encore, sinon ajoutée selon sa priorité.
 */
export function restoreTask(tasks: readonly Item[], entry: Item): Item[] {
  if (tasks.some((task) => task.id === entry.id)) {
    return tasks.map((task) => (task.id === entry.id ? { ...task, done: false } : task))
  }
  return insertByPriority(tasks, { ...entry, done: false, completedAt: undefined })
}

export function startOfDay(timestamp: number): number {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

/** Regroupe l'historique par jour, du plus récent au plus ancien. */
export function groupByDay(history: readonly Item[]): HistoryDay[] {
  const sorted = [...history].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
  const days: HistoryDay[] = []
  for (const entry of sorted) {
    const dayStart = startOfDay(entry.completedAt ?? 0)
    const last = days.at(-1)
    if (last && last.dayStart === dayStart) last.entries.push(entry)
    else days.push({ dayStart, entries: [entry] })
  }
  return days
}
