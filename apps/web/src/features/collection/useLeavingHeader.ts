import { useEffect, useRef, useState } from 'react'

const SMALLEST_MOVE_PX = 5

function placeInPage(): number {
  const lastPlace = document.documentElement.scrollHeight - window.innerHeight
  return Math.max(0, Math.min(window.scrollY, lastPlace))
}

function isTypingIn(header: HTMLElement): boolean {
  const { activeElement } = document
  return activeElement instanceof HTMLInputElement && header.contains(activeElement)
}

export function useLeavingHeader() {
  const headerRef = useRef<HTMLElement>(null)
  const lastPlaceRef = useRef(0)
  const [awayHeight, setAwayHeight] = useState<number | null>(null)

  useEffect(() => {
    lastPlaceRef.current = placeInPage()
    const follow = () => {
      const place = placeInPage()
      const move = place - lastPlaceRef.current
      if (Math.abs(move) < SMALLEST_MOVE_PX) return
      lastPlaceRef.current = place
      const header = headerRef.current
      const isLeaving = move > 0 && header !== null && !isTypingIn(header)
      setAwayHeight(isLeaving ? header.offsetHeight : null)
    }
    window.addEventListener('scroll', follow, { passive: true })
    return () => window.removeEventListener('scroll', follow)
  }, [])

  return { headerRef, awayHeight, comeBack: () => setAwayHeight(null) }
}
