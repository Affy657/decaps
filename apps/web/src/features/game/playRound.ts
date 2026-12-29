import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'
import { paintRound, type Paints } from './paintRound'
import {
  advance,
  aimAt,
  boardOf,
  capCountOf,
  fitTo,
  startRound,
  type Round,
  type RoundEvent,
} from './round'

type Watcher = {
  readonly spared: string
  readonly onStart: () => void
  readonly onChange: (round: Round) => void
  readonly onEnd: (capCount: number) => void
}

const LONGEST_FRAME = 0.034
const SHARPEST_PIXELS = 3
const KEY_STEP = 0.8
const CLINKS_OF_THE_END = [0, 140, 260, 420]
const END_MS = 950

const FEEDBACKS: Readonly<Record<RoundEvent, () => void>> = {
  caught: () => {
    vibrate('tap')
    playSound('clink')
  },
  trapped: () => {
    vibrate('refused')
    playSound('clink')
  },
  missed: () => vibrate('removed'),
  collapsed: () => vibrate('refused'),
}

function paintsOf(canvas: HTMLCanvasElement): Paints {
  const style = getComputedStyle(canvas)
  const token = (name: string) => style.getPropertyValue(name)
  return {
    blonde: token('--beer-blonde'),
    white: token('--beer-white'),
    amber: token('--beer-amber'),
    red: token('--beer-red'),
    brown: token('--beer-brown'),
    black: token('--beer-black'),
    trap: token('--color-alert'),
    dark: token('--color-darkest'),
    outline: token('--color-outline'),
    line: token('--color-side-line'),
    bonus: token('--color-on-cap'),
    font: token('--font-family-title'),
    shadow: style.color,
  }
}

function sizeUp(canvas: HTMLCanvasElement, pen: CanvasRenderingContext2D) {
  const { clientWidth, clientHeight } = canvas
  const sharpness = Math.min(devicePixelRatio, SHARPEST_PIXELS)
  canvas.width = clientWidth * sharpness
  canvas.height = clientHeight * sharpness
  pen.setTransform(sharpness, 0, 0, sharpness, 0, 0)
  return boardOf(clientWidth, clientHeight)
}

export function playRound(canvas: HTMLCanvasElement, watcher: Watcher): () => void {
  const pen = canvas.getContext('2d')
  if (pen === null) return () => undefined

  const { spared, onStart, onChange, onEnd } = watcher
  const paints = paintsOf(canvas)
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const listeners = new AbortController()
  const { signal } = listeners
  const timers: ReturnType<typeof setTimeout>[] = []
  let round = startRound(sizeUp(canvas, pen))
  let isStarted = false
  let shownAt = performance.now()

  const start = () => {
    if (isStarted) return
    isStarted = true
    onStart()
  }
  const end = () => {
    for (const at of CLINKS_OF_THE_END) timers.push(setTimeout(() => playSound('clink'), at))
    timers.push(setTimeout(() => onEnd(capCountOf(round)), END_MS))
  }
  const move = (seconds: number) => {
    round = advance(round, seconds, Math.random)
    if (round.events.length === 0) return
    for (const event of round.events) FEEDBACKS[event]()
    onChange(round)
    if (round.events.includes('collapsed')) end()
  }
  const show = (now: number) => {
    if (isStarted) move(Math.min(LONGEST_FRAME, (now - shownAt) / 1000))
    shownAt = now
    paintRound(pen, isCalm ? { ...round, shake: 0 } : round, { paints, spared })
    frame = requestAnimationFrame(show)
  }
  let frame = requestAnimationFrame(show)

  const follow = ({ clientX }: PointerEvent) => {
    round = aimAt(round, clientX - canvas.getBoundingClientRect().left)
  }
  const press = (event: PointerEvent) => {
    start()
    follow(event)
  }
  const step = ({ key }: KeyboardEvent) => {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return
    start()
    const { capWidth, width } = round.board
    const aim = round.aim + (key === 'ArrowLeft' ? -capWidth : capWidth) * KEY_STEP
    round = aimAt(round, Math.max(0, Math.min(width, aim)))
  }
  canvas.addEventListener('pointerdown', press, { signal })
  canvas.addEventListener('pointermove', follow, { signal })
  window.addEventListener('keydown', step, { signal })
  window.addEventListener(
    'resize',
    () => {
      round = fitTo(round, sizeUp(canvas, pen))
    },
    { signal },
  )

  return () => {
    cancelAnimationFrame(frame)
    listeners.abort()
    timers.forEach(clearTimeout)
  }
}
