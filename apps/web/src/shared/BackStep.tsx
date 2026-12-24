import { useEffect, useEffectEvent } from 'react'
import { NavigationType, useBlocker } from 'react-router'

type BackStepProps = {
  readonly onBack: () => void
}

export function BackStep({ onBack }: BackStepProps) {
  const blocker = useBlocker(({ historyAction }) => historyAction === NavigationType.Pop)
  const goBack = useEffectEvent(onBack)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    blocker.reset()
    goBack()
  }, [blocker])
  return null
}
