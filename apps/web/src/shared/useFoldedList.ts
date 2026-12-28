import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'

export function useFoldedList<Item>(items: readonly Item[], limit: number) {
  const [isUnfolded, setIsUnfolded] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const isFolded = !isUnfolded && items.length > limit
  const unfold = () => {
    flushSync(() => setIsUnfolded(true))
    const firstHidden = listRef.current?.querySelectorAll<HTMLElement>(':scope > li').item(limit)
    const target = firstHidden?.querySelector<HTMLElement>('a, button') ?? firstHidden
    target?.focus()
  }
  return {
    listRef,
    unfold,
    shown: isFolded ? items.slice(0, limit) : items,
    hiddenCount: isFolded ? items.length - limit : 0,
  }
}
