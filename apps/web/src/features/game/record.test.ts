import { afterEach, describe, expect, it } from 'vitest'
import { keepRecord, readRecord } from './record'

describe('the record of the game', () => {
  afterEach(() => localStorage.clear())

  it('starts at the cap that every round gives', () => {
    expect(readRecord()).toBe(1)
  })

  it('is kept on the phone', () => {
    keepRecord(42)
    expect(readRecord()).toBe(42)
  })

  it.each(['', 'many', '-4', '2.5', 'Infinity'])(
    'forgets a kept value that makes no sense, "%s"',
    (kept) => {
      localStorage.setItem('cap-pile-record', kept)
      expect(readRecord()).toBe(1)
    },
  )
})
