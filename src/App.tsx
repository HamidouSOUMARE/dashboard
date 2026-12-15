import { useState, type KeyboardEvent } from 'react'
import { HistoryView } from './components/HistoryView'
import { ItemForm } from './components/ItemForm'
import { ItemList } from './components/ItemList'
import { useStoredList } from './hooks/useStoredList'
import { formatPrice, formatToday } from './lib/format'
import { logCompletion, restoreTask } from './lib/history'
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
  type Item,
  type ListKind,
  type NewItemInput,
} from './lib/items'

type View = ListKind | 'history'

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

const VIEWS: readonly View[] = ['tasks', 'shopping', 'history']

export default function App() {
  const [view, setView] = useState<View>('tasks')
  const [today] = useState(() => formatToday(new Date()))
  const [announcement, setAnnouncement] = useState('')
  const lists: Record<ListKind, ReturnType<typeof useStoredList>> = {
    tasks: useStoredList('tasks'),
    shopping: useStoredList('shopping'),
  }
  const history = useStoredList('history')

  const activeKind: ListKind = view === 'shopping' ? 'shopping' : 'tasks'
  const active = lists[activeKind]
  const tab = TABS.find((t) => t.kind === activeKind) ?? TABS[0]
  const isShopping = activeKind === 'shopping'
  const otherKind: ListKind = isShopping ? 'tasks' : 'shopping'
  const otherTab = TABS.find((t) => t.kind === otherKind) ?? TABS[0]
  const remaining = active.items.filter((item) => !item.done).length
  const doneCount = active.items.length - remaining
  const saveError = active.saveError || history.saveError

  const handleAdd = (input: NewItemInput) => {
    const item = createItem(input, crypto.randomUUID(), Date.now())
    if (item) active.update((items) => insertByPriority(items, item))
  }

  const handleToggle = (id: string) => {
    const item = active.items.find((entry) => entry.id === id)
    if (!item) return
    active.update((items) => toggleItem(items, id))
    // Seules les tâches alimentent l'historique.
    if (activeKind !== 'tasks') return
    if (item.done) history.update((entries) => removeItem(entries, id))
    else history.update((entries) => logCompletion(entries, item, Date.now()))
  }

  const handleTransfer = (id: string) => {
    const target = lists[otherKind]
    const result = transferItem(active.items, target.items, id)
    if (!result) return
    active.update(() => result.source)
    target.update(() => result.target)
    setAnnouncement(`« ${result.item.title} » déplacé vers ${otherTab.destinationLabel}.`)
  }

  const handleRestore = (entry: Item) => {
    history.update((entries) => removeItem(entries, entry.id))
    lists.tasks.update((tasks) => restoreTask(tasks, entry))
    setAnnouncement(`« ${entry.title} » remis dans les tâches du jour.`)
  }

  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const index = VIEWS.indexOf(view)
    const next = VIEWS[(index + (event.key === 'ArrowRight' ? 1 : VIEWS.length - 1)) % VIEWS.length]
    setView(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  const tabs: { view: View; label: string; count?: number }[] = [
    ...TABS.map((t) => ({
      view: t.kind,
      label: t.label,
      count: lists[t.kind].items.filter((item) => !item.done).length,
    })),
    { view: 'history', label: 'Historique' },
  ]

  return (
    <main className="app">
      <header className="app__header">
        <p className="app__date">{today}</p>
        <h1>Ma journée</h1>
      </header>

      <div className="tabs" role="tablist" aria-label="Listes" onKeyDown={handleTabKey}>
        {tabs.map((t) => {
          const selected = t.view === view
          return (
            <button
              key={t.view}
              id={`tab-${t.view}`}
              type="button"
              role="tab"
              className="tabs__tab"
              aria-selected={selected}
              aria-controls="panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setView(t.view)}
            >
              {t.label}
              {t.count !== undefined && (
                <span className="tabs__count" aria-label={`${t.count} restant${t.count > 1 ? 's' : ''}`}>
                  {t.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <section id="panel" role="tabpanel" aria-labelledby={`tab-${view}`} className="panel">
        {saveError && (
          <p className="alert" role="alert">
            Impossible d’enregistrer tes modifications dans ce navigateur (stockage plein ou désactivé).
          </p>
        )}

        {view === 'history' ? (
          <HistoryView
            entries={history.items}
            onRestore={handleRestore}
            onRemove={(id) => history.update((entries) => removeItem(entries, id))}
            onClear={() => history.update(() => [])}
          />
        ) : (
          <>
            <ItemForm key={activeKind} withPrice={isShopping} placeholder={tab.placeholder} onAdd={handleAdd} />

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
              onToggle={handleToggle}
              onRemove={(id) => active.update((items) => removeItem(items, id))}
              onCyclePriority={(id) => active.update((items) => cyclePriority(items, id))}
              onEdit={(id, edit) => active.update((items) => editItem(items, id, edit))}
              transferTarget={otherTab.destinationLabel}
              onTransfer={handleTransfer}
            />

            {active.items.length > 1 && (
              <p className="hint">Glisse la poignée ⠿ pour réordonner. Au clavier : Espace puis ↑ ↓.</p>
            )}
          </>
        )}
      </section>
      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </main>
  )
}
