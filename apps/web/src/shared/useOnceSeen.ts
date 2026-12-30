import { useCallback, useState } from 'react'

const ABOVE_THE_ACTIONS = { rootMargin: '0px 0px -72px 0px', threshold: 0.9 }

const canWatch = () => typeof IntersectionObserver !== 'undefined'

export function useOnceSeen() {
  const [isSeen, setIsSeen] = useState(() => !canWatch())
  const watch = useCallback((element: Element | null) => {
    if (element === null || !canWatch()) return () => undefined
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return
      watcher.disconnect()
      setIsSeen(true)
    }, ABOVE_THE_ACTIONS)
    watcher.observe(element)
    return () => watcher.disconnect()
  }, [])
  return { isSeen, watch }
}
