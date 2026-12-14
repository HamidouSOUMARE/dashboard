import { describe, expect, it } from 'vitest'
import {
  clearDone,
  createItem,
  cyclePriority,
  editItem,
  insertByPriority,
  moveItem,
  parseItems,
  parsePriceInput,
  remainingTotal,
  removeItem,
  toggleItem,
  transferItem,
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

describe('editItem', () => {
  const list = [make('a', 'high', { price: 4 }), make('b')]

  it('updates the title and price of the matching item only', () => {
    const edited = editItem(list, 'a', { title: '  Lait  ', price: 1.239 })
    expect(edited[0]).toMatchObject({ id: 'a', title: 'Lait', price: 1.24, priority: 'high' })
    expect(edited[1]).toBe(list[1])
  })

  it('removes the price when it is cleared', () => {
    expect(editItem(list, 'a', { title: 'a' })[0].price).toBeUndefined()
  })

  it('ignores an empty title', () => {
    expect(editItem(list, 'a', { title: '   ', price: 9 })).toEqual(list)
  })
})

describe('parsePriceInput', () => {
  it('accepts comma and dot decimals', () => {
    expect(parsePriceInput('12,50')).toBe(12.5)
    expect(parsePriceInput(' 3.4 ')).toBe(3.4)
    expect(parsePriceInput('7')).toBe(7)
  })

  it('rejects empty or invalid input', () => {
    expect(parsePriceInput('')).toBeUndefined()
    expect(parsePriceInput('abc')).toBeUndefined()
    expect(parsePriceInput('-3')).toBeUndefined()
    expect(parsePriceInput('1,2,3')).toBeUndefined()
  })
})

describe('transferItem', () => {
  it('moves the item to the target list according to its priority', () => {
    const tasks = [make('t1', 'high', { price: 12, done: true }), make('t2')]
    const shopping = [make('s1', 'high'), make('s2', 'low')]
    const result = transferItem(tasks, shopping, 't1')
    expect(result?.source.map((i) => i.id)).toEqual(['t2'])
    expect(result?.target.map((i) => i.id)).toEqual(['s1', 't1', 's2'])
    expect(result?.item).toMatchObject({ price: 12, done: true, priority: 'high' })
  })

  it('returns null for an unknown id', () => {
    expect(transferItem([make('a')], [], 'zzz')).toBeNull()
  })
})
