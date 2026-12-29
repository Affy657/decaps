import { afterEach, describe, expect, it } from 'vitest'
import {
  forgetComparedPrices,
  keepComparedPrices,
  MOST_COMPARED_PRICES,
  readComparedPrices,
  withPrice,
  type ComparedPrice,
} from './comparedPrices'

const CAN: ComparedPrice = { name: null, centiliters: 50, alcoholByVolume: 8.6, price: 1.3 }
const BOTTLE: ComparedPrice = { name: 'Postiche', centiliters: 33, alcoholByVolume: 5, price: 2 }

describe('the compared prices', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('starts empty', () => {
    expect(readComparedPrices()).toEqual([])
  })

  it('stays on the phone until it is erased', () => {
    keepComparedPrices([CAN, BOTTLE])
    expect(readComparedPrices()).toEqual([CAN, BOTTLE])
    forgetComparedPrices()
    expect(localStorage).toHaveLength(0)
  })

  it('puts the last price first, without repeating the same one', () => {
    expect(withPrice([CAN, BOTTLE], { ...BOTTLE })).toEqual([BOTTLE, CAN])
    expect(withPrice([CAN], { ...CAN, price: 1.5 })).toEqual([{ ...CAN, price: 1.5 }, CAN])
  })

  it('lets go of the oldest price beyond the limit', () => {
    const full = Array.from({ length: MOST_COMPARED_PRICES }, (_, price) => ({ ...CAN, price }))
    const prices = withPrice(full, BOTTLE)
    expect(prices).toHaveLength(MOST_COMPARED_PRICES)
    expect(prices[0]).toEqual(BOTTLE)
    expect(prices).not.toContainEqual(full.at(-1))
  })

  it.each(['{', '3', 'null', '{}'])('ignores what it cannot read: %s', (kept) => {
    localStorage.setItem('compared-prices', kept)
    expect(readComparedPrices()).toEqual([])
  })

  it('ignores a line that it cannot read', () => {
    const lines = [null, 3, { name: 'Postiche' }, { ...CAN, price: '2' }, { ...CAN, name: 3 }, CAN]
    localStorage.setItem('compared-prices', JSON.stringify(lines))
    expect(readComparedPrices()).toEqual([CAN])
  })
})
