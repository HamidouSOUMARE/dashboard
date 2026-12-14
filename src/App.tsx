import { useState, type KeyboardEvent } from 'react'
import { ItemForm } from './components/ItemForm'
import { ItemList } from './components/ItemList'
import { useStoredList } from './hooks/useStoredList'
import { formatPrice, formatToday } from './lib/format'
import {
  clearDone,
  createItem,
  cyclePriority,
  editItem,
  insertByPriority,
  moveItem,
  remainingTotal,
  removeItem,
  toggleItem,
  transferItem,
  type ListKind,
  type NewItemInput,
} from './lib/items'

interface TabConfig {
  kind: ListKind
  label: string
  /** Utilisé dans « Déplacer vers … ». */
  destinationLabel: string
  placeholder: string
  emptyMessage: string
}

const TABS: readonly TabConfig[] = [
  {
    kind: 'tasks',
    label: 'Tâches du jour',
    destinationLabel: 'les tâches du jour',
    placeholder: 'Qu’as-tu à faire aujourd’hui ?',
    emptyMessage: 'Aucune tâche pour l’instant. Ajoute ta première tâche ci-dessus.',
  },
  {
    kind: 'shopping',
    label: 'Achats',
    destinationLabel: 'les achats',
    placeholder: 'Que veux-tu acheter ?',
    emptyMessage: 'Ta liste d’achats est vide.',
  },
]

export default function App() {
  const [activeKind, setActiveKind] = useState<ListKind>('tasks')
  const [today] = useState(() => formatToday(new Date()))
  const [announcement, setAnnouncement] = useState('')
  const lists: Record<ListKind, ReturnType<typeof useStoredList>> = {
    tasks: useStoredList('tasks'),
    shopping: useStoredList('shopping'),
  }
  const active = lists[activeKind]
  const tab = TABS.find((t) => t.kind === activeKind) ?? TABS[0]
  const isShopping = activeKind === 'shopping'
  const otherKind: ListKind = isShopping ? 'tasks' : 'shopping'
  const otherTab = TABS.find((t) => t.kind === otherKind) ?? TABS[0]
  const remaining = active.items.filter((item) => !item.done).length
  const doneCount = active.items.length - remaining

  const handleAdd = (input: NewItemInput) => {
    const item = createItem(input, crypto.randomUUID(), Date.now())
    if (item) active.update((items) => insertByPriority(items, item))
  }

  const handleTransfer = (id: string) => {
    const target = lists[otherKind]
    const result = transferItem(active.items, target.items, id)
    if (!result) return
    active.update(() => result.source)
    target.update(() => result.target)
    setAnnouncement(`« ${result.item.title} » déplacé vers ${otherTab.destinationLabel}.`)
  }

  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const index = TABS.findIndex((t) => t.kind === activeKind)
    const next = TABS[(index + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]
    setActiveKind(next.kind)
    document.getElementById(`tab-${next.kind}`)?.focus()
  }

  return (
    <main className="app">
      <header className="app__header">
        <p className="app__date">{today}</p>
        <h1>Ma journée</h1>
      </header>

      <div className="tabs" role="tablist" aria-label="Listes" onKeyDown={handleTabKey}>
        {TABS.map((t) => {
          const selected = t.kind === activeKind
          const count = lists[t.kind].items.filter((item) => !item.done).length
          return (
            <button
              key={t.kind}
              id={`tab-${t.kind}`}
              type="button"
              role="tab"
              className="tabs__tab"
              aria-selected={selected}
              aria-controls="panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveKind(t.kind)}
            >
              {t.label}
              <span className="tabs__count" aria-label={`${count} restant${count > 1 ? 's' : ''}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <section id="panel" role="tabpanel" aria-labelledby={`tab-${activeKind}`} className="panel">
        <ItemForm key={activeKind} withPrice={isShopping} placeholder={tab.placeholder} onAdd={handleAdd} />

        {active.saveError && (
          <p className="alert" role="alert">
            Impossible d’enregistrer tes modifications dans ce navigateur (stockage plein ou désactivé).
          </p>
        )}

        {active.items.length > 0 && (
          <div className="list-toolbar">
            <span aria-live="polite">
              <strong>{remaining}</strong> restant{remaining > 1 ? 's' : ''}
              {isShopping && (
                <>
                  {' · '}
                  <strong>{formatPrice(remainingTotal(active.items))}</strong> à prévoir
                </>
              )}
            </span>
            <button
              type="button"
              className="button button--ghost"
              disabled={doneCount === 0}
              onClick={() => active.update(clearDone)}
            >
              Retirer les terminés
            </button>
          </div>
        )}

        <ItemList
          items={active.items}
          emptyMessage={tab.emptyMessage}
          withPrice={isShopping}
          onMove={(activeId, overId) => active.update((items) => moveItem(items, activeId, overId))}
          onToggle={(id) => active.update((items) => toggleItem(items, id))}
          onRemove={(id) => active.update((items) => removeItem(items, id))}
          onCyclePriority={(id) => active.update((items) => cyclePriority(items, id))}
          onEdit={(id, edit) => active.update((items) => editItem(items, id, edit))}
          transferTarget={otherTab.destinationLabel}
          onTransfer={handleTransfer}
        />

        {active.items.length > 1 && (
          <p className="hint">Glisse la poignée ⠿ pour réordonner. Au clavier : Espace puis ↑ ↓.</p>
        )}
      </section>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </main>
  )
}
