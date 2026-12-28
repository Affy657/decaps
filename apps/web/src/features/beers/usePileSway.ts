import { useState } from 'react'
import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'

const WIDEST_SWING = 15
const SWING_CURVE = 1.6
const TILT = 8
const SLIDE = 9
const LIFT = -3

const sideAfter = (pushes: number): number => {
  if (pushes === 0) return 0
  return pushes % 2 === 1 ? 1 : -1
}

export function usePileSway(capCount: number) {
  const [pushes, setPushes] = useState(0)
  const side = sideAfter(pushes)
  const sideBefore = sideAfter(Math.max(0, pushes - 1))

  const push = () => {
    vibrate('land')
    playSound('clink')
    setPushes(pushes + 1)
  }

  const swayOf = (position: number) => {
    if (pushes === 0) return {}
    const height = (position + 1) / capCount
    const looseness = position === capCount - 1 ? 1 : 0
    return {
      '--cap-swing': `${side * WIDEST_SWING * height ** SWING_CURVE}px`,
      '--cap-tilt': `${side * looseness * TILT}deg`,
      '--cap-slide': `${side * looseness * SLIDE}px`,
      '--cap-lift': `${looseness * LIFT}px`,
      '--cap-tilt-before': `${sideBefore * looseness * TILT}deg`,
      '--cap-slide-before': `${sideBefore * looseness * SLIDE}px`,
    }
  }

  return { pushes, push, swayOf }
}
