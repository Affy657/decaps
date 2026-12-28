import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { NavigationType, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { focusItem } from './focusItem'

const SHOWN_KEY = 'shown'

export function useListInSteps<Item>(items: readonly Item[], step: number) {
  const [address, setAddress] = useSearchParams()
  const { key } = useLocation()
  const isSamePlace = useNavigationType() === NavigationType.Replace
  const written = Number(address.get(SHOWN_KEY))
  const addressed = Number.isInteger(written) ? Math.max(written, step) : step
  const [visit, setVisit] = useState(key)
  const [limit, setLimit] = useState(addressed)
  const listRef = useRef<HTMLUListElement>(null)
  if (!isSamePlace && visit !== key) {
    setVisit(key)
    setLimit(addressed)
  }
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
