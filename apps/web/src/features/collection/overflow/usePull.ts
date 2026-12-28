import { useEffect, useRef, useState } from 'react'
import { isTooHard } from './pull'

type Finger = { readonly x: number; readonly y: number; readonly isPulling: boolean }

const isInSheet = (target: EventTarget | null) =>
  target instanceof Element && target.closest('dialog') !== null

export function usePull(onTooHard: () => void) {
  const pageRef = useRef<HTMLDivElement>(null)
  const onTooHardRef = useRef(onTooHard)
  const fingerRef = useRef<Finger | null>(null)
  const [pull, setPull] = useState(0)

  useEffect(() => {
    onTooHardRef.current = onTooHard
  }, [onTooHard])

  useEffect(() => {
    const page = pageRef.current
    if (page === null) return undefined

    const release = () => {
      fingerRef.current = null
      setPull(0)
    }
    const press = ({ touches, target }: TouchEvent) => {
      const [touch] = touches
      const canPull = touches.length === 1 && window.scrollY <= 0 && !isInSheet(target)
      if (touch === undefined || !canPull) release()
      else fingerRef.current = { x: touch.clientX, y: touch.clientY, isPulling: false }
    }
    const move = (event: TouchEvent) => {
      const [touch] = event.touches
      const finger = fingerRef.current
      if (finger === null || touch === undefined) return
      const down = touch.clientY - finger.y
      const isPulling = finger.isPulling || down > Math.abs(touch.clientX - finger.x)
      if (!isPulling) {
        fingerRef.current = null
        return
      }
      event.preventDefault()
      fingerRef.current = { ...finger, isPulling }
      if (isTooHard(down, window.innerHeight)) {
        release()
        onTooHardRef.current()
      } else {
        setPull(Math.max(0, down))
      }
    }

    page.addEventListener('touchstart', press, { passive: true })
    page.addEventListener('touchmove', move, { passive: false })
    page.addEventListener('touchend', release)
    page.addEventListener('touchcancel', release)
    return () => {
      page.removeEventListener('touchstart', press)
      page.removeEventListener('touchmove', move)
      page.removeEventListener('touchend', release)
      page.removeEventListener('touchcancel', release)
    }
  }, [])

  return { pageRef, pull }
}
