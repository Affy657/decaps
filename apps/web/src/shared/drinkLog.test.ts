import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  EMPTY_LOG,
  eraseOldDrinks,
  forgetDrinkLog,
  keepDrinkLog,
  readDrinkLog,
  type DrunkBeer,
} from './drinkLog'

const NOW = new Date('2026-12-28T22:00:00').getTime()
const HOUR_MS = 3_600_000

const beerDrunk = (hoursAgo: number): DrunkBeer => ({
  name: 'Postiche',
  choice: 'postiche bottle33',
  centiliters: 33,
  alcoholByVolume: 5,
  drunkAt: NOW - hoursAgo * HOUR_MS,
})

describe('the drink log', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it('starts empty', () => {
    expect(readDrinkLog()).toEqual(EMPTY_LOG)
  })

  it('stays on the phone', () => {
    const log = {
      weight: 70,
      drinks: [beerDrunk(1), { ...beerDrunk(2), name: null, choice: null }],
    }
    keepDrinkLog(log)
    expect(readDrinkLog()).toEqual(log)
  })

  it('drops a beer two days later', () => {
    keepDrinkLog({ weight: 70, drinks: [beerDrunk(49), beerDrunk(47)] })
    expect(readDrinkLog()).toEqual({ weight: 70, drinks: [beerDrunk(47)] })
  })

  it('erases the old beers from the phone, and not only from the page', () => {
    keepDrinkLog({ weight: 70, drinks: [beerDrunk(49), beerDrunk(47)] })
    eraseOldDrinks()
    expect(JSON.parse(localStorage.getItem('drink-log') ?? '')).toEqual({
      weight: 70,
      drinks: [beerDrunk(47)],
    })
  })

  it('writes nothing on the phone of a member who never used it', () => {
    eraseOldDrinks()
    expect(localStorage).toHaveLength(0)
  })

  it('goes away when the member leaves', () => {
    keepDrinkLog({ weight: 70, drinks: [] })
    forgetDrinkLog()
    expect(localStorage).toHaveLength(0)
  })

  it.each(['{', '3', 'null', '{"weight":"70","drinks":[]}', '{"weight":70,"drinks":{}}', '{}'])(
    'ignores what it cannot read: %s',
    (kept) => {
      localStorage.setItem('drink-log', kept)
      expect(readDrinkLog()).toEqual(EMPTY_LOG)
    },
  )

  it('still reads a beer written before its photo was kept', () => {
    const { choice, ...older } = beerDrunk(2)
    expect(choice).toBe('postiche bottle33')
    localStorage.setItem('drink-log', JSON.stringify({ weight: 70, drinks: [older] }))
    expect(readDrinkLog().drinks).toEqual([{ ...older, choice: null }])
  })

  it('ignores a beer that it cannot read', () => {
    const drinks = [null, { name: 3 }, { ...beerDrunk(1), drunkAt: 'yesterday' }, beerDrunk(2)]
    localStorage.setItem('drink-log', JSON.stringify({ weight: null, drinks }))
    expect(readDrinkLog()).toEqual({ weight: null, drinks: [beerDrunk(2)] })
  })
})
