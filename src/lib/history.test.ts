import { describe, expect, it } from 'vitest'
import { formatDayLabel } from './format'
import { MAX_HISTORY, groupByDay, logCompletion, restoreTask } from './history'
import type { Item } from './items'

const at = (y: number, m: number, d: number, h = 12): number => new Date(y, m - 1, d, h).getTime()

const make = (id: string, extra: Partial<Item> = {}): Item => ({
  id,
  title: id,
  done: false,
  priority: 'medium',
  createdAt: 0,
  ...extra,
})

describe('logCompletion', () => {
  it('adds the task on top, marked done with its completion time', () => {
    const history = logCompletion([make('old', { done: true, completedAt: 1 })], make('a'), 42)
    expect(history.map((e) => e.id)).toEqual(['a', 'old'])
    expect(history[0]).toMatchObject({ done: true, completedAt: 42 })
  })

  it('replaces a previous entry for the same task', () => {
    const history = logCompletion([make('a', { completedAt: 1 })], make('a'), 99)
    expect(history).toHaveLength(1)
    expect(history[0].completedAt).toBe(99)
  })

  it('keeps at most MAX_HISTORY entries', () => {
    const full = Array.from({ length: MAX_HISTORY }, (_, i) => make(`e${i}`, { completedAt: i }))
    const history = logCompletion(full, make('new'), 1000)
    expect(history).toHaveLength(MAX_HISTORY)
    expect(history[0].id).toBe('new')
  })
})

describe('restoreTask', () => {
  const entry = make('a', { done: true, completedAt: 5, priority: 'high' })

  it('unchecks the task when it is still in the list', () => {
    const tasks = [make('b'), make('a', { done: true })]
    expect(restoreTask(tasks, entry).map((t) => [t.id, t.done])).toEqual([
      ['b', false],
      ['a', false],
    ])
  })

  it('adds the task back according to its priority otherwise', () => {
    const restored = restoreTask([make('b')], entry)
    expect(restored.map((t) => t.id)).toEqual(['a', 'b'])
    expect(restored[0]).toMatchObject({ done: false, completedAt: undefined })
  })
})

describe('groupByDay', () => {
  it('groups entries by local day, most recent first', () => {
    const days = groupByDay([
      make('mon-am', { completedAt: at(2026, 12, 14, 9) }),
      make('tue', { completedAt: at(2026, 12, 15, 10) }),
      make('mon-pm', { completedAt: at(2026, 12, 14, 18) }),
    ])
    expect(days.map((d) => d.entries.map((e) => e.id))).toEqual([['tue'], ['mon-pm', 'mon-am']])
    expect(days[0].dayStart).toBe(at(2026, 12, 15, 0))
  })
})

describe('formatDayLabel', () => {
  const now = new Date(at(2026, 12, 15, 16))

  it('names today and yesterday', () => {
    expect(formatDayLabel(at(2026, 12, 15, 0), now)).toBe('Aujourd’hui')
    expect(formatDayLabel(at(2026, 12, 14, 0), now)).toBe('Hier')
  })

  it('shows the year only for another year', () => {
    expect(formatDayLabel(at(2026, 12, 1, 0), now)).not.toMatch(/2026/)
    expect(formatDayLabel(at(2025, 12, 1, 0), now)).toMatch(/2025/)
  })
})
