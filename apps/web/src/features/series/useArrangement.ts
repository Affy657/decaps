import { useSearchParams } from 'react-router'
import { memberSeriesPath, PATHS } from '@/shared/paths'
import {
  CRATE_CATEGORIES,
  SERIES_ORDERS,
  type CrateCategory,
  type SeriesOrder,
} from './arrangedCrates'

type Arrangement = {
  readonly category: CrateCategory | null
  readonly order: SeriesOrder
}

export const shelvesPath = (username: string | undefined) =>
  username === undefined ? PATHS.series : memberSeriesPath(username)

export const categoryPath = (category: CrateCategory, username: string | undefined) =>
  `${shelvesPath(username)}?category=${category}`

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
  const category = CRATE_CATEGORIES.find((one) => one === address.get('category')) ?? null
  const order = SERIES_ORDERS.find((one) => one === address.get('order')) ?? 'progress'
  return { category, order, arrange }
}
