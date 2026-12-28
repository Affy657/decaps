import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useSearchParams } from 'react-router'
import { focusItem } from './focusItem'

const SHOWN_KEY = 'shown'

export function useListInSteps<Item>(items: readonly Item[], step: number) {
  const [address, setAddress] = useSearchParams()
  const [limit, setLimit] = useState(() => {
    const addressed = Number(address.get(SHOWN_KEY))
    return Number.isInteger(addressed) ? Math.max(addressed, step) : step
  })
  const listRef = useRef<HTMLUListElement>(null)
  const showNext = () => {
    const next = limit + step
    flushSync(() => setLimit(next))
    focusItem(listRef.current, limit)
    setAddress(
      (current) => {
        const changed = new URLSearchParams(current)
        changed.set(SHOWN_KEY, String(next))
        return changed
      },
      { replace: true, preventScrollReset: true },
    )
  }
  return {
    listRef,
    showNext,
    shown: items.slice(0, limit),
    nextCount: Math.min(step, Math.max(items.length - limit, 0)),
  }
}
