const priceFormatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}

export function formatToday(date: Date): string {
  return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

const DAY_MS = 24 * 60 * 60 * 1000

/** « Aujourd’hui », « Hier » ou la date du jour (avec l’année si elle diffère). */
export function formatDayLabel(dayStart: number, now: Date): string {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const diffDays = Math.round((today.getTime() - dayStart) / DAY_MS)
  if (diffDays === 0) return 'Aujourd’hui'
  if (diffDays === 1) return 'Hier'
  const date = new Date(dayStart)
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  })
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
