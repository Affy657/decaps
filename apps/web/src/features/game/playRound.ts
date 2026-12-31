import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'
import { wantsLessMotion } from '@/shared/lessMotion'
import { paintRound, type Paints, type Words } from './paintRound'
import {
  advance,
  aimAt,
  boardOf,
  FIRST_CAP,
  fitTo,
  startRound,
  type Round,
  type RoundEvent,
} from './round'

type Game = {
  readonly words: Words
  readonly record: number
  readonly startsAtOnce: boolean
  readonly onStart: () => void
  readonly onPause: () => void
  readonly onChange: (round: Round) => void
  readonly onEnd: () => void
}

const LONGEST_FRAME = 0.034
const SHARPEST_PIXELS = 3
const KEY_STEP = 0.8
const SLIDE_GAIN = 1.4
const CLINKS_OF_THE_END = [0, 140, 260, 420]
const END_MS = 950
const RISING_NOTES = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]
const LOW_NOTE = 0.6

const FEEDBACKS: Readonly<Record<RoundEvent, (round: Round) => void>> = {
  caught: ({ pile }) => {
    const caughtBefore = pile.length - FIRST_CAP - 1
    vibrate('tap')
    playSound('clink', RISING_NOTES[caughtBefore % RISING_NOTES.length])
  },
  beaten: () => vibrate('success'),
  wrong: () => {
    vibrate('refused')
    playSound('clink', LOW_NOTE)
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
    black: token('--beer-black'),
    alert: token('--color-alert'),
    dark: token('--color-darkest'),
    outline: token('--color-outline'),
    line: token('--color-side-line'),
    text: style.color,
    font: token('--font-family-title'),
    shadow: style.outlineColor,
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

const isOver = ({ finalCount, loose, scores }: Round): boolean =>
  finalCount !== null && loose.length === 0 && scores.length === 0

export function playRound(canvas: HTMLCanvasElement, game: Game): () => void {
  const pen = canvas.getContext('2d')
  if (pen === null) return () => undefined

  const { words, record, startsAtOnce, onStart, onPause, onChange, onEnd } = game
  const paints = paintsOf(canvas)
  const isCalm = wantsLessMotion()
  const listeners = new AbortController()
  const { signal } = listeners
  const timers: ReturnType<typeof setTimeout>[] = []
  let round = startRound(sizeUp(canvas, pen), { record, random: Math.random })
  let isStarted = startsAtOnce
  let finger: { readonly id: number; readonly x: number } | null = null
  let shownAt = performance.now()
  let frame: number | null = null

  const paintSoon = () => {
    frame ??= requestAnimationFrame(show)
  }

  const start = () => {
    if (isStarted) return
    isStarted = true
    onStart()
    paintSoon()
  }
  const end = () => {
    for (const at of CLINKS_OF_THE_END) timers.push(setTimeout(() => playSound('clink'), at))
    timers.push(setTimeout(() => onEnd(), END_MS))
  }
  const move = (seconds: number) => {
    round = advance(round, seconds, Math.random)
    if (round.events.length === 0) return
    for (const event of round.events) FEEDBACKS[event](round)
    onChange(round)
    if (round.events.includes('collapsed')) end()
  }
  const show = (now: number) => {
    frame = null
    if (isStarted) move(Math.min(LONGEST_FRAME, (now - shownAt) / 1000))
    shownAt = now
    paintRound(pen, isCalm ? { ...round, shake: 0, drops: [] } : round, {
      paints,
      words,
      showsRecord: isStarted,
    })
    if (isStarted && !isOver(round)) paintSoon()
  }
  onChange(round)
  paintSoon()

  const pointAt = (x: number) => {
    round = aimAt(round, x - canvas.getBoundingClientRect().left)
    paintSoon()
  }
  const press = ({ pointerId, pointerType, clientX }: PointerEvent) => {
    start()
    if (pointerType === 'touch') finger = { id: pointerId, x: clientX }
    else pointAt(clientX)
  }
  const follow = ({ pointerId, pointerType, clientX }: PointerEvent) => {
    if (pointerType !== 'touch') {
      pointAt(clientX)
      return
    }
    finger ??= { id: pointerId, x: clientX }
    if (finger.id !== pointerId) return
    round = aimAt(round, round.aim + (clientX - finger.x) * SLIDE_GAIN)
    finger = { id: pointerId, x: clientX }
  }
  const lift = ({ pointerId }: PointerEvent) => {
    if (finger?.id === pointerId) finger = null
  }
  const pause = () => {
    if (document.visibilityState !== 'hidden' || !isStarted || round.finalCount !== null) return
    isStarted = false
    onPause()
  }
  const step = ({ key }: KeyboardEvent) => {
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return
    start()
    const { capWidth } = round.board
    round = aimAt(round, round.aim + (key === 'ArrowLeft' ? -capWidth : capWidth) * KEY_STEP)
  }
  canvas.addEventListener('pointerdown', press, { signal })
  canvas.addEventListener('pointermove', follow, { signal })
  canvas.addEventListener('pointerup', lift, { signal })
  canvas.addEventListener('pointercancel', lift, { signal })
  document.addEventListener('visibilitychange', pause, { signal })
  window.addEventListener('keydown', step, { signal })
  window.addEventListener(
    'resize',
    () => {
      round = fitTo(round, sizeUp(canvas, pen))
      paintSoon()
    },
    { signal },
  )

  return () => {
    if (frame !== null) cancelAnimationFrame(frame)
    listeners.abort()
    timers.forEach(clearTimeout)
  }
}
