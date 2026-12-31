import { useEffect, useRef } from 'react'
import type { ChangeDraft } from '@/features/collection/beerChange'

export function useShownProblem(checked: readonly ChangeDraft[] | null) {
  const answers = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (checked !== null) {
      answers.current?.querySelector('[role=alert]')?.scrollIntoView({ block: 'center' })
    }
  }, [checked])
  return answers
}
