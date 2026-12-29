import { useState } from 'react'
import {
  forgetComparedPrices,
  keepComparedPrices,
  readComparedPrices,
  withPrice,
  type ComparedPrice,
} from '@/shared/comparedPrices'
import { vibrate } from '@/shared/feedback/vibrations'

export function useComparedPrices() {
  const [prices, setPrices] = useState(readComparedPrices)
  const [added, setAdded] = useState<ComparedPrice | null>(null)
  const change = (changed: readonly ComparedPrice[]) => {
    keepComparedPrices(changed)
    setPrices(changed)
  }
  return {
    prices,
    added,
    add: (price: ComparedPrice) => {
      vibrate('land')
      change(withPrice(prices, price))
      setAdded(price)
    },
    remove: (removed: ComparedPrice) => {
      vibrate('removed')
      change(prices.filter((price) => price !== removed))
    },
    erase: () => {
      vibrate('removed')
      forgetComparedPrices()
      setPrices([])
    },
  }
}
