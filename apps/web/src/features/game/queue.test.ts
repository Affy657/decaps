import { describe, expect, it } from 'vitest'
import { moveOn, QUEUE_COLORS, QUEUE_LENGTH, rowWith, startQueue } from './queue'

const CHANCES = [0, 0.3, 0.5, 0.7, 0.999]

const drawing = (...chances: readonly number[]) => {
  let drawn = 0
  return () => chances[drawn++ % chances.length] ?? 0
}

describe('the queue of caps to catch', () => {
  it.each(CHANCES)(
    'never asks for the same color twice in a row, with a chance of %d',
    (chance) => {
      const queue = startQueue(() => chance)
      expect(queue).toHaveLength(QUEUE_LENGTH)
      queue.slice(1).forEach((color, place) => expect(color).not.toBe(queue[place]))
    },
  )

  it('moves on by one cap, and a new one comes at the end', () => {
    const queue = startQueue(drawing(0.2, 0.8, 0.5))
    const next = moveOn(queue, () => 0)
    expect(next).toHaveLength(QUEUE_LENGTH)
    expect(next.slice(0, -1)).toEqual(queue.slice(1))
    expect(next.at(-1)).not.toBe(queue.at(-1))
  })
})

describe('a row of caps', () => {
  it.each(CHANCES)(
    'holds the wanted color once, among other ones, with a chance of %d',
    (chance) => {
      for (const wanted of QUEUE_COLORS) {
        const row = rowWith(wanted, 3, () => chance)
        expect(new Set(row).size).toBe(3)
        expect(row).toContain(wanted)
      }
    },
  )

  it('puts the wanted color anywhere', () => {
    const places = [0, 0.5, 0.9].map((chance) => rowWith('amber', 3, () => chance).indexOf('amber'))
    expect(places).toEqual([0, 1, 2])
  })
})
