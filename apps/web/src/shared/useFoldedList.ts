import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { focusItem } from './focusItem'

export function useFoldedList<Item>(items: readonly Item[], limit: number) {
  const [isUnfolded, setIsUnfolded] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const isFolded = !isUnfolded && items.length > limit
  const unfold = () => {
    flushSync(() => setIsUnfolded(true))
    focusItem(listRef.current, limit)
  }
  return {
    listRef,
    unfold,
    shown: isFolded ? items.slice(0, limit) : items,
    hiddenCount: isFolded ? items.length - limit : 0,
  }
}
