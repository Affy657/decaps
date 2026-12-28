import { expect, expectTypeOf, it } from 'vitest'
import type { Country } from '../api/client'
import { COUNTRIES } from './country'

it('lists each country of the API once', () => {
  expectTypeOf<Country>().toEqualTypeOf<(typeof COUNTRIES)[number]>()
  expect(new Set(COUNTRIES).size).toBe(COUNTRIES.length)
})
