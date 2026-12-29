import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
import { followFingers } from './gesture'
import type { MapPoint } from './projection'
import { useGlide } from './useGlide'
import { movedBy, onTheMap, zoomedAt, type Size, type View } from './view'

const STILL_A_TAP = 8
const THROW_MS = 140
const FRESH_SPEED_MS = 60
const WHEEL_STEP = 0.01
const TRACKPAD_PAUSE_MS = 200

type Speed = MapPoint & { readonly at: number }

const STANDING: Speed = { x: 0, y: 0, at: -Infinity }

type MapViewOptions = {
  readonly stage: RefObject<HTMLDivElement | null>
  readonly size: Size
  readonly startAt: (size: Size) => View
  readonly onRest: (view: View) => void
}

export type MapMoves = ReturnType<typeof useMapView>

export function useMapView({ stage, size, startAt, onRest }: MapViewOptions) {
  const [moved, setMoved] = useState<View | null>(null)
  const [isMoving, setIsMoving] = useState(false)
  const view = onTheMap(moved ?? startAt(size), size)
  const latest = useRef(view)
  const aim = useRef<View | null>(null)
  const settle = useRef(onRest)
  const fingers = useRef(new Map<number, MapPoint>())
  const pressedAt = useRef<MapPoint | null>(null)
  const isDragging = useRef(false)
  const speed = useRef(STANDING)
  const pause = useRef(0)

  useEffect(() => {
    latest.current = view
    settle.current = onRest
  })

  const show = (next: View) => {
    latest.current = next
    setMoved(next)
  }
  const rest = (next: View) => {
    aim.current = null
    setIsMoving(false)
    settle.current(next)
  }
  const { glide, stop } = useGlide(show, rest)
  const cancelGlide = useCallback(() => {
    stop()
    aim.current = null
  }, [stop])
  const glideTo = (next: View) => {
    const reached = onTheMap(next, size)
    aim.current = reached
    setIsMoving(true)
    glide(latest.current, reached)
  }

  const pointIn = ({ clientX, clientY }: PointerEvent): MapPoint => {
    const { left = 0, top = 0 } = stage.current?.getBoundingClientRect() ?? {}
    return { x: clientX - left, y: clientY - top }
  }

  const press = (event: PointerEvent) => {
    if (event.button !== 0) return
    cancelGlide()
    const point = pointIn(event)
    if (fingers.current.size === 0) {
      pressedAt.current = point
      isDragging.current = false
      speed.current = STANDING
    }
    fingers.current.set(event.pointerId, point)
  }

  const release = (event: PointerEvent) => {
    if (!fingers.current.delete(event.pointerId) || fingers.current.size > 0) return
    if (!isDragging.current) {
      if (isMoving) rest(latest.current)
      return
    }
    const { x, y, at } = speed.current
    const isThrown = event.type === 'pointerup' && event.timeStamp - at < FRESH_SPEED_MS
    if (isThrown) glideTo(movedBy(latest.current, x * THROW_MS, y * THROW_MS))
    else rest(latest.current)
  }

  const move = (event: PointerEvent) => {
    if (!fingers.current.has(event.pointerId)) return
    if (event.buttons === 0) {
      release(event)
      return
    }
    const before = [...fingers.current.values()]
    const point = pointIn(event)
    const from = pressedAt.current ?? point
    if (!isDragging.current) {
      const isTap = Math.hypot(point.x - from.x, point.y - from.y) < STILL_A_TAP
      if (isTap && before.length === 1) return
      isDragging.current = true
      setIsMoving(true)
    }
    stage.current?.setPointerCapture(event.pointerId)
    const last = fingers.current.get(event.pointerId) ?? point
    fingers.current.set(event.pointerId, point)
    const elapsed = Math.max(event.timeStamp - speed.current.at, 1)
    const isPinching = before.length > 1
    speed.current = isPinching
      ? STANDING
      : {
          x: (point.x - last.x) / elapsed,
          y: (point.y - last.y) / elapsed,
          at: event.timeStamp,
        }
    show(followFingers(latest.current, size, { from: before, to: [...fingers.current.values()] }))
  }

  useEffect(() => {
    const element = stage.current
    if (element === null) return undefined
    const pinchOnTrackpad = (event: WheelEvent) => {
      if (!event.ctrlKey) return
      event.preventDefault()
      cancelGlide()
      clearTimeout(pause.current)
      const { left, top } = element.getBoundingClientRect()
      const finger = { x: event.clientX - left, y: event.clientY - top }
      const factor = Math.exp(-event.deltaY * WHEEL_STEP)
      latest.current = onTheMap(zoomedAt(latest.current, size, { factor, around: finger }), size)
      setMoved(latest.current)
      setIsMoving(true)
      pause.current = window.setTimeout(() => {
        setIsMoving(false)
        settle.current(latest.current)
      }, TRACKPAD_PAUSE_MS)
    }
    element.addEventListener('wheel', pinchOnTrackpad, { passive: false })
    return () => {
      clearTimeout(pause.current)
      element.removeEventListener('wheel', pinchOnTrackpad)
    }
  }, [stage, size, cancelGlide])

  return {
    view,
    isMoving,
    glideTo,
    zoomBy: (factor: number) => {
      const middle = { x: size.width / 2, y: size.height / 2 }
      glideTo(zoomedAt(aim.current ?? latest.current, size, { factor, around: middle }))
    },
    wasDragged: () => isDragging.current,
    fingers: {
      onPointerDown: press,
      onPointerMove: move,
      onPointerUp: release,
      onPointerCancel: release,
    },
  }
}
