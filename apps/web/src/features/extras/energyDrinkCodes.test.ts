import { expect, it } from 'vitest'
import type { Gtin } from '@/shared/domain/gtin'
import { isEnergyDrinkCode } from './energyDrinkCodes'

it('knows the codes of a maker of energy drinks', () => {
  expect(isEnergyDrinkCode('09002490100070' as Gtin)).toBe(true)
  expect(isEnergyDrinkCode('02000000000909' as Gtin)).toBe(false)
})
