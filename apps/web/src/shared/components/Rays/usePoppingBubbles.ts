import { useCallback, useEffect, useRef, useState } from 'react'
import { vibrate } from '@/shared/feedback/vibrations'
import { isInSight } from './isInSight'
import { nearestBubble } from './nearestBubble'

type Burst = { readonly x: number; readonly y: number; readonly size: number }
type Pressed = { readonly index: number; readonly burst: Burst }

const TOUCHABLE = 'a, button, input, label, select, textarea'

const isOnControl = (target: EventTarget | null) =>
  target instanceof Element && target.closest(TOUCHABLE) !== null

const circleOf = (bubble: Element) => {
  const { x, y, width } = bubble.getBoundingClientRect()
  return { x: x + width / 2, y: y + width / 2, size: width }
}

function bubbleUnder(layer: Element, { clientX, clientY, target }: PointerEvent): Pressed | null {
  if (isOnControl(target) || !isInSight(layer, clientX, clientY)) return null
  const circles = [...layer.querySelectorAll('[data-bubble]')].map(circleOf)
  const index = nearestBubble({ x: clientX, y: clientY }, circles)
  const circle = index === null ? undefined : circles[index]
  if (index === null || circle === undefined) return null
  const { x, y } = layer.getBoundingClientRect()
  return { index, burst: { ...circle, x: circle.x - x, y: circle.y - y } }
}

export function usePoppingBubbles() {
  const layerRef = useRef<HTMLDivElement>(null)
  const pressedRef = useRef<Pressed | null>(null)
  const [bursts, setBursts] = useState<ReadonlyMap<number, Burst>>(new Map())

  useEffect(() => {
    const press = (event: PointerEvent) => {
      const layer = layerRef.current
      pressedRef.current = layer === null ? null : bubbleUnder(layer, event)
    }
    const forget = () => {
      pressedRef.current = null
    }
    const pop = () => {
      if (pressedRef.current === null) return
      const { index, burst } = pressedRef.current
      forget()
      vibrate('tap')
      setBursts((shown) => new Map(shown).set(index, burst))
    }
    document.addEventListener('pointerdown', press)
    document.addEventListener('pointercancel', forget)
    document.addEventListener('pointerup', pop)
    return () => {
      document.removeEventListener('pointerdown', press)
      document.removeEventListener('pointercancel', forget)
      document.removeEventListener('pointerup', pop)
    }
  }, [])

  const bringBack = useCallback((index: number) => {
    setBursts((shown) => new Map([...shown].filter(([popped]) => popped !== index)))
  }, [])

  return { layerRef, bursts, bringBack }
}
