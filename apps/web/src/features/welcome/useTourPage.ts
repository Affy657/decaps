import { useEffect, useEffectEvent, useState } from 'react'
import { NavigationType, useLocation, useNavigate, useNavigationType } from 'react-router'
import { isNumber } from '@/shared/guards'

type TourState = {
  readonly tourPage: number
}

function pageIn(state: unknown): number {
  const isTurned = typeof state === 'object' && state !== null && 'tourPage' in state
  return isTurned && isNumber(state.tourPage) ? state.tourPage : 0
}

export function useTourPage(last: number, onLeave: () => void) {
  const { pathname, search, state } = useLocation()
  const navigate = useNavigate()
  const [hasGoneOn, setHasGoneOn] = useState(false)
  const isBackward = useNavigationType() === NavigationType.Pop && hasGoneOn
  const [leftOn, setLeftOn] = useState<number | null>(null)
  const kept = Math.min(pageIn(state), last)
  const isOut = leftOn !== null && kept === 0
  const finish = useEffectEvent(onLeave)
  useEffect(() => {
    if (isOut) finish()
  }, [isOut])

  return {
    page: leftOn ?? kept,
    isBackward,
    goOn: () => {
      if (kept === last) return
      const next: TourState = { tourPage: kept + 1 }
      setHasGoneOn(true)
      void navigate(pathname + search, { state: next })
    },
    goBack: () => {
      if (kept > 0) void navigate(-1)
    },
    leave: () => {
      setLeftOn(kept)
      if (kept > 0) void navigate(-kept)
    },
  }
}
