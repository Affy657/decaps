import { SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import type { BeerColor } from '@/shared/domain/beer'
import {
  attract,
  CATCHES_BEFORE_SHOWER,
  dropGift,
  fallSecondsOf,
  FIRST_GIFT_WAIT,
  FULL_LIVES,
  isGift,
  openGift,
  pourShower,
  startShower,
  wearOff,
  type Gift,
} from './surprises'

export type Random = () => number

export type Board = {
  readonly width: number
  readonly height: number
  readonly left: number
  readonly playWidth: number
  readonly capWidth: number
  readonly capStep: number
  readonly ground: number
}

export type CapColor = BeerColor | 'trap' | 'dark'

export type FallingCap = {
  readonly x: number
  readonly y: number
  readonly speed: number
  readonly turn: number
  readonly spin: number
  readonly kind: 'cap' | 'trap' | 'bonus' | Gift
  readonly color: CapColor
  readonly isFree: boolean
}

export type PiledCap = {
  readonly x: number
  readonly slip: number
  readonly squash: number
  readonly color: CapColor
}

export type LooseCap = {
  readonly x: number
  readonly y: number
  readonly speedX: number
  readonly speedY: number
  readonly turn: number
  readonly spin: number
  readonly color: CapColor
}

export type Score = {
  readonly x: number
  readonly y: number
  readonly age: number
  readonly gain: number | 'record' | 'shower' | Gift
}

export type RoundEvent =
  'caught' | 'beaten' | 'gift' | 'shower' | 'trapped' | 'missed' | 'collapsed'

export type Round = {
  readonly board: Board
  readonly aim: number
  readonly top: number
  readonly sway: number
  readonly pile: readonly PiledCap[]
  readonly falling: readonly FallingCap[]
  readonly loose: readonly LooseCap[]
  readonly scores: readonly Score[]
  readonly events: readonly RoundEvent[]
  readonly lives: number
  readonly caught: number
  readonly record: number
  readonly tallest: number
  readonly finalCount: number | null
  readonly wait: number
  readonly gap: number
  readonly lastDrop: number
  readonly lastTrap: number | null
  readonly magnet: number
  readonly slow: number
  readonly giftWait: number
  readonly shower: number
  readonly showerWait: number
  readonly nextShower: number
  readonly sink: number
  readonly shake: number
}

export const LIVES = FULL_LIVES
export const BONUS_CAPS = 3
export const SCORE_SECONDS = 0.9
export const FIRST_CAP = 1

const WIDEST_PLAY = 480
const NARROWEST_CAP = 64
const WIDEST_CAP = 88
const CAP_SHARE = 0.2
const GROUND_SHARE = 0.26
const FOAM_COVER = 12
const EDGE_MARGIN = 4

const FIRST_WAIT = 0.6
const CATCHES_TO_FULL_PACE = 50
const LATE_PACE = 0.5
const CATCHES_TO_LATE_PACE = 350
const PLAY_WIDTHS_PER_SECOND = 1.15
const CATCHES_BEFORE_TRAPS = 6
const CATCHES_BEFORE_BONUS = 10
const TRAP_LOSS = 5
const PLAIN_COLORS = ['blonde', 'amber', 'white', 'brown', 'black', 'blonde', 'amber'] as const

const FOLLOW_SECONDS = 0.025
const EASE_SECONDS = 0.08
const SWAY_SECONDS = 0.05
const SWAY_REACH = 0.03
const CAPS_TO_FULL_SWAY = 14
const STRAIGHTENING = 0.85
const CATCH_REACH = 0.66
const LATE_CATCH = 0.3

const GRAVITY = 1500
const PILE_TOP_SHARE = 0.17

const clamp = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value))
const around = (random: Random) => random() - 0.5
const easing = (seconds: number, settleSeconds: number) => 1 - Math.exp(-seconds / settleSeconds)

export function boardOf(width: number, height: number): Board {
  const playWidth = Math.min(width, WIDEST_PLAY)
  const capWidth = clamp(playWidth * CAP_SHARE, NARROWEST_CAP, WIDEST_CAP)
  return {
    width,
    height,
    left: (width - playWidth) / 2,
    playWidth,
    capWidth,
    capStep: (SIDE_CAP_STEP * capWidth) / SIDE_CAP_WIDTH,
    ground: height * (1 - GROUND_SHARE) - FOAM_COVER,
  }
}

export function startRound(board: Board, record: number = FIRST_CAP): Round {
  const middle = board.width / 2
  return {
    board,
    aim: middle,
    top: middle,
    sway: 0,
    pile: [{ x: middle, slip: 0, squash: 0, color: 'dark' }],
    falling: [],
    loose: [],
    scores: [],
    events: [],
    lives: LIVES,
    caught: 0,
    record,
    tallest: FIRST_CAP,
    finalCount: null,
    wait: FIRST_WAIT,
    gap: FIRST_WAIT,
    lastDrop: middle,
    lastTrap: null,
    magnet: 0,
    slow: 0,
    giftWait: FIRST_GIFT_WAIT,
    shower: 0,
    showerWait: 0,
    nextShower: CATCHES_BEFORE_SHOWER,
    sink: 0,
    shake: 0,
  }
}

export const capCountOf = ({ finalCount, pile }: Round): number => finalCount ?? pile.length

export const heightOf = ({ board, sink }: Round, place: number): number =>
  board.ground - (place + 1) * board.capStep + sink

export const isInSight = (round: Round, place: number): boolean =>
  heightOf(round, place) < round.board.ground + round.board.capWidth / 2

export function aimAt(round: Round, aim: number): Round {
  const { left, playWidth, capWidth } = round.board
  const edge = capWidth / 2 + EDGE_MARGIN
  return { ...round, aim: clamp(aim, left + edge, left + playWidth - edge) }
}

export function fitTo(round: Round, board: Board): Round {
  const { board: before } = round
  const across = (x: number) =>
    board.left + ((x - before.left) / before.playWidth) * board.playWidth
  const place = <Cap extends { readonly x: number }>(cap: Cap): Cap => ({
    ...cap,
    x: across(cap.x),
  })
  const turned: Round = {
    ...round,
    board,
    top: across(round.top),
    lastDrop: across(round.lastDrop),
    lastTrap: null,
    pile: round.pile.map(place),
    falling: round.falling.map((cap) => ({
      ...place(cap),
      y: (cap.y / before.height) * board.height,
    })),
  }
  return aimAt(turned, across(round.aim))
}

const paceOf = ({ caught }: Round) =>
  Math.min(1, caught / CATCHES_TO_FULL_PACE) +
  clamp((caught - CATCHES_TO_FULL_PACE) / CATCHES_TO_LATE_PACE, 0, LATE_PACE)

const plainColor = (random: Random): CapColor =>
  PLAIN_COLORS[Math.floor(random() * PLAIN_COLORS.length)] ?? 'blonde'

function kindOf(round: Round, chance: number): FallingCap['kind'] {
  if (round.caught >= CATCHES_BEFORE_TRAPS && chance < 0.14 + paceOf(round) * 0.12) return 'trap'
  if (round.caught >= CATCHES_BEFORE_BONUS && chance > 0.93) return 'bonus'
  return 'cap'
}

const colorOf = (kind: FallingCap['kind'], random: Random): CapColor => {
  if (kind === 'trap') return 'trap'
  return kind === 'bonus' ? 'dark' : plainColor(random)
}

type Detour = { readonly board: Board; readonly distance: number }

function awayFrom(place: number, x: number, { board, distance }: Detour): number {
  if (Math.abs(x - place) >= distance) return x
  const middle = board.left + board.playWidth / 2
  const direction = place > middle ? -1 : 1
  return place + direction * distance
}

function dropPlace(round: Round, kind: FallingCap['kind'], random: Random): number {
  const { board, lastDrop, lastTrap, gap } = round
  const margin = board.capWidth * 0.62
  const least = board.left + margin
  const most = board.left + board.playWidth - margin
  if (kind === 'trap') {
    const x = least + random() * (most - least)
    return awayFrom(lastDrop, x, { board, distance: board.capWidth * 1.5 })
  }
  const share = Math.min(0.45 + paceOf(round) * 0.4, gap * PLAY_WIDTHS_PER_SECOND)
  const nearest = Math.max(least, lastDrop - board.playWidth * share)
  const farthest = Math.min(most, lastDrop + board.playWidth * share)
  const x = nearest + random() * (farthest - nearest)
  return lastTrap === null ? x : awayFrom(lastTrap, x, { board, distance: board.capWidth * 1.25 })
}

function dropNext(round: Round, seconds: number, random: Random): Round {
  const wait = round.wait - seconds
  if (round.shower > 0) return round
  if (wait > 0) return { ...round, wait }
  const { board, falling } = round
  const pace = paceOf(round)
  const kind = kindOf(round, random())
  const x = dropPlace(round, kind, random)
  const next: FallingCap = {
    x,
    y: -board.capWidth,
    speed: board.height * (0.42 + pace * 0.36) * (0.97 + random() * 0.06),
    turn: random() * 6,
    spin: around(random) * 7,
    kind,
    color: colorOf(kind, random),
    isFree: false,
  }
  const gap = 1 - pace * 0.5 + random() * 0.15
  return {
    ...round,
    falling: [...falling, next],
    ...(kind === 'trap' ? { lastTrap: x } : { lastDrop: x, lastTrap: null }),
    wait: gap,
    gap,
  }
}

function followFinger(round: Round, seconds: number): Round {
  const top = round.top + (round.aim - round.top) * easing(seconds, FOLLOW_SECONDS)
  const moved = top - round.top
  const speed = moved / seconds
  const sway = round.sway + (speed - round.sway) * easing(seconds, SWAY_SECONDS)
  const ease = easing(seconds, EASE_SECONDS)
  let lean = 0
  const pile = round.pile
    .toReversed()
    .map(({ x: before, slip, squash, color }, depth) => {
      const bend = sway * SWAY_REACH * Math.min(1, depth / CAPS_TO_FULL_SWAY)
      const rest = top + lean + bend
      lean -= slip * STRAIGHTENING ** depth
      const x = before + moved
      return {
        x: x + (rest - x) * ease,
        slip,
        squash: Math.max(0, squash - seconds * 6),
        color,
      }
    })
    .toReversed()
  return { ...round, top, sway, pile }
}

type Throw = { readonly from: number; readonly force: number }

function throwOff(round: Round, { from, force }: Throw, random: Random): Round {
  const thrown = round.pile.flatMap(({ x, color }, place) =>
    place >= from && isInSight(round, place)
      ? [
          {
            x,
            y: heightOf(round, place),
            speedX: around(random) * force,
            speedY: -random() * force * 0.9 - 80,
            turn: 0,
            spin: around(random) * 14,
            color,
          },
        ]
      : [],
  )
  return { ...round, pile: round.pile.slice(0, from), loose: [...round.loose, ...thrown] }
}

function loseLife(round: Round, random: Random): Round {
  const lives = round.lives - 1
  const missed: Round = { ...round, lives, shake: 1, events: [...round.events, 'missed'] }
  if (lives > 0) return missed
  return {
    ...throwOff(missed, { from: 0, force: 520 }, random),
    falling: [],
    finalCount: round.pile.length,
    events: [...missed.events, 'collapsed'],
  }
}

function hitTrap(round: Round, cap: FallingCap, random: Random): Round {
  const from = Math.max(1, round.pile.length - TRAP_LOSS)
  const hit = throwOff(round, { from, force: 420 }, random)
  const bounced = { x: cap.x, y: cap.y, speedX: 160, speedY: -260, turn: 0, spin: 9 }
  return {
    ...hit,
    loose: [...hit.loose, { ...bounced, color: cap.color }],
    scores: [
      ...hit.scores,
      { x: round.top, y: cap.y - 30, age: 0, gain: from - round.pile.length },
    ],
    events: [...hit.events, 'trapped'],
    shake: 1,
  }
}

const pileUp = (round: Round, cap: Omit<PiledCap, 'squash'>): Round => ({
  ...round,
  pile: [...round.pile, { ...cap, squash: 1 }],
})

function measure(round: Round, y: number): Round {
  const tallest = Math.max(round.tallest, round.pile.length)
  const { record } = round
  const isBeaten = record > FIRST_CAP && round.tallest <= record && tallest > record
  if (!isBeaten) return { ...round, tallest }
  return {
    ...round,
    tallest,
    scores: [{ x: round.top, y, age: 0, gain: 'record' }],
    events: [...round.events, 'beaten'],
  }
}

function catchCap(round: Round, cap: FallingCap, random: Random): Round {
  const furthest = round.board.capWidth * 0.13
  const slip = clamp((cap.x - round.top) * 0.3, -furthest, furthest)
  const above = cap.y - 30
  const caught: Round = {
    ...pileUp(round, { x: cap.x, slip, color: cap.color }),
    caught: round.caught + (cap.isFree ? 0 : 1),
    events: [...round.events, 'caught'],
  }
  if (cap.kind !== 'bonus') return measure(caught, above)
  const score = { x: round.top, y: above, age: 0, gain: BONUS_CAPS }
  const grown = Array.from({ length: BONUS_CAPS - 1 }).reduce<Round>(
    (current) => pileUp(current, { x: cap.x, slip: around(random) * 4, color: plainColor(random) }),
    { ...caught, scores: [...round.scores, score] },
  )
  return measure(grown, above)
}

function reachesPile(round: Round, before: number, { x, y, kind }: FallingCap): boolean {
  const { capWidth } = round.board
  const line = heightOf(round, round.pile.length - 1) - 6
  const lowest = line + (kind === 'trap' ? 0 : capWidth * LATE_CATCH)
  const isAbovePile = Math.abs(x - round.top) < capWidth * CATCH_REACH
  return before <= lowest && y > line && isAbovePile
}

const moveFalling =
  (seconds: number, random: Random) =>
  (round: Round, cap: FallingCap): Round => {
    if (round.finalCount !== null) return round
    const moved = {
      ...cap,
      x: attract(round, cap, seconds),
      y: cap.y + cap.speed * seconds,
      turn: cap.turn + cap.spin * seconds,
    }
    if (reachesPile(round, cap.y, moved)) {
      if (isGift(cap.kind)) return openGift(round, cap.kind, moved.y - 30)
      return cap.kind === 'trap' ? hitTrap(round, moved, random) : catchCap(round, moved, random)
    }
    if (moved.y <= round.board.ground + round.board.capWidth) {
      return { ...round, falling: [...round.falling, moved] }
    }
    return cap.isFree || cap.kind === 'trap' ? round : loseLife(round, random)
  }

function settle(round: Round, seconds: number): Round {
  const { board, pile, sink } = round
  const deepest = Math.max(0, pile.length * board.capStep - board.height * PILE_TOP_SHARE)
  return {
    ...round,
    sink: sink + (deepest - sink) * (1 - 0.02 ** seconds),
    shake: Math.max(0, round.shake - seconds * 4),
    loose: round.loose
      .map((cap) => {
        const speedY = cap.speedY + GRAVITY * seconds
        return {
          ...cap,
          x: cap.x + cap.speedX * seconds,
          y: cap.y + speedY * seconds,
          speedY,
          turn: cap.turn + cap.spin * seconds,
        }
      })
      .filter(({ y }) => y < board.height + 100),
    scores: round.scores
      .map((score) => ({ ...score, age: score.age + seconds }))
      .filter(({ age }) => age < SCORE_SECONDS),
  }
}

const dropAll = (round: Round, seconds: number, random: Random): Round =>
  pourShower(dropGift(dropNext(round, seconds, random), seconds, random), seconds, () =>
    plainColor(random),
  )

export function advance(round: Round, seconds: number, random: Random): Round {
  if (seconds <= 0) return { ...round, events: [] }
  const settled = settle({ ...round, events: [] }, seconds)
  if (round.finalCount !== null) return settled
  const fallSeconds = fallSecondsOf(settled, seconds)
  const awake = startShower(wearOff(settled, seconds))
  const ready = followFinger(dropAll(awake, fallSeconds, random), seconds)
  return ready.falling.reduce(moveFalling(fallSeconds, random), { ...ready, falling: [] })
}
