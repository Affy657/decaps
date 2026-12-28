import { useEffect, useState } from 'react'

const SECOND_MS = 1000

export function useSecondsUntil(moment: number): number {
  const [now, setNow] = useState(Date.now)
  const seconds = Math.max(0, Math.ceil((moment - now) / SECOND_MS))
  const isOver = seconds === 0

  useEffect(() => {
    if (isOver) return undefined
    const timer = setInterval(() => setNow(Date.now()), SECOND_MS)
    return () => clearInterval(timer)
  }, [isOver])

  return seconds
}
