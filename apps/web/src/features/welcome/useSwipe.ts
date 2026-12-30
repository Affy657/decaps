import { useRef, type PointerEvent } from 'react'

const SHORTEST_SWIPE = 48

type Swipe = {
  readonly onLeft: () => void
  readonly onRight: () => void
}

type Point = { readonly x: number; readonly y: number }

const pointOf = ({ clientX, clientY }: PointerEvent): Point => ({ x: clientX, y: clientY })

const isSwipe = (from: Point, to: Point) => {
  const across = Math.abs(to.x - from.x)
  return across >= SHORTEST_SWIPE && across > Math.abs(to.y - from.y)
}

export function useSwipe({ onLeft, onRight }: Swipe) {
  const start = useRef<Point | null>(null)
  return {
    onPointerDown: (event: PointerEvent) => {
      if (event.isPrimary && event.pointerType !== 'mouse') start.current = pointOf(event)
    },
    onPointerUp: (event: PointerEvent) => {
      const from = start.current
      if (from === null || !event.isPrimary) return
      start.current = null
      const to = pointOf(event)
      if (!isSwipe(from, to)) return
      if (to.x < from.x) onLeft()
      else onRight()
    },
    onPointerCancel: () => {
      start.current = null
    },
  }
}
