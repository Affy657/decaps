import { useEffect, useRef } from 'react'
import { onTheWay, type View } from './view'

const GLIDE_MS = 420
const LESS_MOTION = '(prefers-reduced-motion: reduce)'

const slowingDown = (share: number) => 1 - (1 - share) ** 3

export function useGlide(show: (view: View) => void, arrive: (view: View) => void) {
  const frame = useRef(0)
  const stop = () => cancelAnimationFrame(frame.current)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const glide = (from: View, to: View) => {
    stop()
    if (matchMedia(LESS_MOTION).matches) {
      show(to)
      arrive(to)
      return
    }
    let start: number | null = null
    const move = (now: number) => {
      start ??= now
      const share = Math.min((now - start) / GLIDE_MS, 1)
      if (share === 1) {
        show(to)
        arrive(to)
        return
      }
      show(onTheWay(from, to, slowingDown(share)))
      frame.current = requestAnimationFrame(move)
    }
    frame.current = requestAnimationFrame(move)
  }

  return { glide, stop }
}
