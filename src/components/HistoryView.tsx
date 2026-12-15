import { useState } from 'react'
import { formatDayLabel, formatTime } from '../lib/format'
import { groupByDay } from '../lib/history'
import { PRIORITY_LABELS, type Item } from '../lib/items'

interface HistoryViewProps {
  entries: Item[]
  onRestore: (entry: Item) => void
  onRemove: (id: string) => void
  onClear: () => void
}

export function HistoryView({ entries, onRestore, onRemove, onClear }: HistoryViewProps) {
  const [now] = useState(() => new Date())

  if (entries.length === 0) {
    return (
      <div className="empty">
        <p>Aucune tâche faite pour l’instant. Coche une tâche pour la retrouver ici.</p>
      </div>
    )
  }

  const handleClear = () => {
    if (window.confirm('Vider tout l’historique ? Cette action est définitive.')) onClear()
  }

  return (
    <>
      <div className="list-toolbar">
        <span>
          <strong>{entries.length}</strong> tâche{entries.length > 1 ? 's' : ''} faite{entries.length > 1 ? 's' : ''}
        </span>
        <button type="button" className="button button--ghost" onClick={handleClear}>
          Vider l’historique
        </button>
      </div>

      {groupByDay(entries).map((day) => {
        const label = formatDayLabel(day.dayStart, now)
        const headingId = `history-day-${day.dayStart}`
        return (
          <section key={day.dayStart} className="history-day" aria-labelledby={headingId}>
            <h2 id={headingId} className="history-day__title">
              {label}
              <span className="history-day__count">{day.entries.length}</span>
            </h2>
            <ul className="list">
              {day.entries.map((entry) => (
                <li key={entry.id} className="item item--history">
                  <svg
                    className="item__done-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="10" cy="10" r="8" />
                    <path d="M6.5 10.5l2.5 2.5 4.5-5" />
                  </svg>
                  <span className="item__title item__title--static">{entry.title}</span>
                  {entry.completedAt !== undefined && (
                    <time className="item__time" dateTime={new Date(entry.completedAt).toISOString()}>
                      {formatTime(entry.completedAt)}
                    </time>
                  )}
                  <span className={`prio prio--static prio--${entry.priority}`}>
                    {PRIORITY_LABELS[entry.priority]}
                  </span>
                  <button
                    type="button"
                    className="item__transfer"
                    onClick={() => onRestore(entry)}
                    title="Remettre dans les tâches du jour"
                    aria-label={`Remettre « ${entry.title} » dans les tâches du jour`}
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
                      <path d="M3 3v4h4" />
                      <path d="M3.5 10a5 5 0 1 0 .5-5L3 7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="item__delete"
                    onClick={() => onRemove(entry.id)}
                    aria-label={`Supprimer « ${entry.title} » de l’historique`}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <path d="M2 2l10 10M12 2L2 12" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}
