import { useState } from 'react'
import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'

export type LooseCapHold = {
  readonly touches: number
  readonly isFalling: boolean
  readonly touch: () => void
}

export function useLooseCap(touchesToFall: number): LooseCapHold {
  const [touches, setTouches] = useState(0)
  const touch = () => {
    if (touches >= touchesToFall) return
    const isLast = touches + 1 === touchesToFall
    vibrate(isLast ? 'pop' : 'shake')
    playSound(isLast ? 'pschitt' : 'clink')
    setTouches(touches + 1)
  }
  return { touches, isFalling: touches >= touchesToFall, touch }
}
