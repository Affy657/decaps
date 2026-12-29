import { useSearchParams } from 'react-router'
import type { SeriesCategory } from '@/shared/api/client'
import { SERIES_CATEGORIES, SERIES_ORDERS, type SeriesOrder } from './arrangedSeries'

type Arrangement = {
  readonly category: SeriesCategory | null
  readonly order: SeriesOrder
}

export function useArrangement() {
  const [address, setAddress] = useSearchParams()
  const arrange = (change: Partial<Arrangement>) =>
    setAddress(
      (current) => {
        const changed = new URLSearchParams(current)
        for (const [key, value] of Object.entries(change)) {
          if (value === null) changed.delete(key)
          else changed.set(key, value)
        }
        return changed
      },
      { replace: true },
    )
  const category = SERIES_CATEGORIES.find((one) => one === address.get('category')) ?? null
  const order = SERIES_ORDERS.find((one) => one === address.get('order')) ?? 'progress'
  return { category, order, arrange }
}
