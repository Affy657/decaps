import { useEffect, useRef, type AnimationEvent } from 'react'
import { expectSound, playSound } from './sounds'
import type { Sound } from './soundShapes'
import { vibrate, type Vibration } from './vibrations'

type Impact = {
  readonly sound?: Sound
  readonly vibration?: Vibration
}

export type Moments = {
  readonly steps: readonly (Impact & { readonly at: number })[]
  readonly still?: Impact
}

const MS_PER_SECOND = 1000
const SHORTEST_ANIMATION_MS = 100

function hit({ sound, vibration }: Impact): void {
  if (sound !== undefined) playSound(sound)
  if (vibration !== undefined) vibrate(vibration)
}

const durationOf = (element: Element) =>
  Number.parseFloat(getComputedStyle(element).animationDuration) * MS_PER_SECOND

export function useMoments({ steps, still }: Moments) {
  const timers = useRef<number[]>([])
  const isPlayed = useRef(false)

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])

  return ({ target, currentTarget }: AnimationEvent) => {
    if (target !== currentTarget || isPlayed.current) return
    isPlayed.current = true
    const duration = durationOf(currentTarget)
    if (duration < SHORTEST_ANIMATION_MS) {
      if (still !== undefined) hit(still)
      return
    }
    const lastSound = steps.findLast(({ sound }) => sound !== undefined)
    if (lastSound !== undefined) expectSound(lastSound.at * duration)
    timers.current = steps.map((step) => window.setTimeout(() => hit(step), step.at * duration))
  }
}
