import { useEffect, useEffectEvent, useState } from 'react'
import type { LightProblem } from '@/shared/domain/photoProblem'

const LOOK_EVERY_MS = 700

export function useLightCheck(
  isActive: boolean,
  look: () => LightProblem | null,
): LightProblem | null {
  const [problem, setProblem] = useState<LightProblem | null>(null)
  const lookNow = useEffectEvent(look)

  useEffect(() => {
    if (!isActive) return undefined
    let previous: LightProblem | null = null
    const timer = setInterval(() => {
      const seen = lookNow()
      if (seen === previous) setProblem(seen)
      previous = seen
    }, LOOK_EVERY_MS)
    return () => clearInterval(timer)
  }, [isActive])

  return problem
}
