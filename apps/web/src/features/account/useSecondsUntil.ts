import { useEffect, useState } from 'react'

const SECOND_MS = 1000

const secondsLeft = (moment: number) => Math.max(0, Math.ceil((moment - Date.now()) / SECOND_MS))

export function useSecondsUntil(moment: number): number {
  const [, setTick] = useState(0)
  const seconds = secondsLeft(moment)
  const isOver = seconds === 0

  useEffect(() => {
    if (isOver) return undefined
    const timer = setInterval(() => setTick((tick) => tick + 1), SECOND_MS)
    return () => clearInterval(timer)
  }, [isOver])

  return seconds
}
