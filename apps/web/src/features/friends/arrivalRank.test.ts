import { expect, it } from 'vitest'
import { arrivalRank } from './arrivalRank'

it.each([
  [0, 0],
  [5, 5],
  [40, 8],
])('makes the one at place %i wait %i steps', (place, steps) => {
  expect(arrivalRank(place)).toBe(steps)
})
