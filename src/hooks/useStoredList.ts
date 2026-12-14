import { useCallback, useRef, useState } from 'react'
import { parseItems, type Item } from '../lib/items'

const STORAGE_PREFIX = 'ma-journee:'

function load(key: string): Item[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key)
    return raw === null ? [] : parseItems(JSON.parse(raw))
  } catch (error) {
    console.error(`Impossible de lire la liste "${key}"`, error)
    return []
  }
}

/** Renvoie true si l'enregistrement a réussi. */
function save(key: string, items: Item[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(items))
    return true
  } catch (error) {
    console.error(`Impossible d'enregistrer la liste "${key}"`, error)
    return false
  }
}

export interface StoredList {
  items: Item[]
  update: (fn: (items: Item[]) => Item[]) => void
  saveError: boolean
}

/** Liste d'éléments synchronisée avec le localStorage. */
export function useStoredList(key: string): StoredList {
  const [items, setItems] = useState<Item[]>(() => load(key))
  const [saveError, setSaveError] = useState(false)
  const latest = useRef(items)

  const update = useCallback(
    (fn: (items: Item[]) => Item[]) => {
      const next = fn(latest.current)
      latest.current = next
      setItems(next)
      setSaveError(!save(key, next))
    },
    [key],
  )

  return { items, update, saveError }
}
