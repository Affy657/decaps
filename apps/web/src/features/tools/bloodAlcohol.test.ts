import { describe, expect, it } from 'vitest'
import { drunkAtIn, estimateFrom, isDangerous, isStillRising, timeOf } from './bloodAlcohol'

const HOUR_MS = 3_600_000
const NOW = new Date('2026-12-28T22:00:00').getTime()

const beer = (hoursAgo: number, centiliters = 50, alcoholByVolume = 5) => ({
  centiliters,
  alcoholByVolume,
  drunkAt: NOW - hoursAgo * HOUR_MS,
})

describe('the estimate of the blood alcohol level', () => {
  it('goes from the smallest to the largest level that the averages give', () => {
    expect(estimateFrom([beer(0)], 70, NOW)).toEqual({ lowest: 0.4, highest: 0.6 })
  })

  it('goes down with time, at the slowest rate for the largest level', () => {
    expect(estimateFrom([beer(2)], 70, NOW)).toEqual({ lowest: 0.1, highest: 0.4 })
  })

  it('adds a beer to what is left of the others, whatever their order', () => {
    const expected = { lowest: 0.6, highest: 1 }
    expect(estimateFrom([beer(2), beer(0)], 70, NOW)).toEqual(expected)
    expect(estimateFrom([beer(0), beer(2)], 70, NOW)).toEqual(expected)
  })

  it('does not save the time spent without alcohol for the next beer', () => {
    expect(estimateFrom([beer(40), beer(0)], 70, NOW)).toEqual(estimateFrom([beer(0)], 70, NOW))
  })

  it('is higher for a lighter person', () => {
    expect(estimateFrom([beer(0)], 50, NOW)).toEqual({ lowest: 0.6, highest: 0.8 })
  })

  it('never says that nothing is left', () => {
    expect(estimateFrom([beer(30)], 70, NOW)).toEqual({ lowest: 0, highest: 0.1 })
  })

  it('is dangerous above 3 g/L', () => {
    expect([3, 3.1].map((highest) => isDangerous({ lowest: 2, highest }))).toEqual([false, true])
  })

  it.each([
    [[], 70],
    [[beer(0)], null],
  ])('waits for a beer and a weight', (drinks, weight) => {
    expect(estimateFrom(drinks, weight, NOW)).toBeNull()
  })
})

describe('the level that still rises', () => {
  it('lasts an hour after the last beer', () => {
    expect(isStillRising([beer(3), beer(0.9)], NOW)).toBe(true)
    expect(isStillRising([beer(3), beer(1)], NOW)).toBe(false)
  })
})

describe('the time of a beer', () => {
  it('is the last time that the clock showed it', () => {
    expect(drunkAtIn('21:30', NOW)).toBe(new Date('2026-12-28T21:30:00').getTime())
    expect(drunkAtIn('22:00', NOW + 30_000)).toBe(NOW)
    expect(drunkAtIn('23:15', NOW)).toBe(new Date('2026-12-27T23:15:00').getTime())
  })

  it('is missing when the field is empty', () => {
    expect(drunkAtIn('', NOW)).toBeNull()
  })

  it('starts at the time of the phone', () => {
    expect(timeOf(new Date('2026-12-28T09:05:00').getTime())).toBe('09:05')
  })
})
