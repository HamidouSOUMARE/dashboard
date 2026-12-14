import { describe, expect, it } from 'vitest'
import {
  clearDone,
  createItem,
  cyclePriority,
  insertByPriority,
  moveItem,
  parseItems,
  remainingTotal,
  removeItem,
  toggleItem,
  type Item,
} from './items'

const make = (id: string, priority: Item['priority'] = 'medium', extra: Partial<Item> = {}): Item => ({
  id,
  title: id,
  done: false,
  priority,
  createdAt: 0,
  ...extra,
})

describe('createItem', () => {
  it('trims the title and rejects empty titles', () => {
    expect(createItem({ title: '   ', priority: 'low' }, 'a', 1)).toBeNull()
    expect(createItem({ title: '  Pain  ', priority: 'low' }, 'a', 1)?.title).toBe('Pain')
  })

  it('keeps valid prices rounded to cents and drops invalid ones', () => {
    expect(createItem({ title: 'x', priority: 'low', price: 3.456 }, 'a', 1)?.price).toBe(3.46)
    expect(createItem({ title: 'x', priority: 'low', price: -2 }, 'a', 1)?.price).toBeUndefined()
    expect(createItem({ title: 'x', priority: 'low', price: Number.NaN }, 'a', 1)?.price).toBeUndefined()
  })
})

describe('insertByPriority', () => {
  it('inserts after the last item of the same priority', () => {
    const list = [make('h1', 'high'), make('m1'), make('l1', 'low')]
    expect(insertByPriority(list, make('h2', 'high')).map((i) => i.id)).toEqual(['h1', 'h2', 'm1', 'l1'])
    expect(insertByPriority(list, make('l2', 'low')).map((i) => i.id)).toEqual(['h1', 'm1', 'l1', 'l2'])
  })
})

describe('moveItem', () => {
  const list = [make('a'), make('b'), make('c')]

  it('moves an item down and up', () => {
    expect(moveItem(list, 'a', 'c').map((i) => i.id)).toEqual(['b', 'c', 'a'])
    expect(moveItem(list, 'c', 'a').map((i) => i.id)).toEqual(['c', 'a', 'b'])
  })

  it('leaves the list unchanged for unknown ids', () => {
    expect(moveItem(list, 'a', 'zzz').map((i) => i.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('item updates', () => {
  it('toggles, removes, cycles priority and clears done items', () => {
    const list = [make('a', 'high'), make('b', 'low')]
    const toggled = toggleItem(list, 'a')
    expect(toggled[0].done).toBe(true)
    expect(clearDone(toggled).map((i) => i.id)).toEqual(['b'])
    expect(removeItem(list, 'b').map((i) => i.id)).toEqual(['a'])
    expect(cyclePriority(list, 'a')[0].priority).toBe('medium')
    expect(cyclePriority(list, 'b')[1].priority).toBe('high')
  })
})

describe('remainingTotal', () => {
  it('sums prices of unchecked items without float drift', () => {
    const list = [
      make('a', 'low', { price: 0.1 }),
      make('b', 'low', { price: 0.2 }),
      make('c', 'low', { price: 5, done: true }),
    ]
    expect(remainingTotal(list)).toBe(0.3)
  })
})

describe('parseItems', () => {
  it('ignores corrupted entries and fills defaults', () => {
    const parsed = parseItems([{ id: 'a', title: 'ok', priority: 'nope' }, { id: 1 }, null, 'x'])
    expect(parsed).toEqual([
      { id: 'a', title: 'ok', done: false, priority: 'medium', price: undefined, createdAt: 0 },
    ])
    expect(parseItems('not an array')).toEqual([])
  })
})
