import { SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import type { BeerColor } from '@/shared/domain/beer'

export type Random = () => number

export type Board = {
  readonly width: number
  readonly height: number
  readonly left: number
  readonly playWidth: number
  readonly capWidth: number
  readonly capStep: number
}

export type CapColor = BeerColor | 'trap' | 'dark'

export type FallingCap = {
  readonly x: number
  readonly y: number
  readonly speed: number
  readonly turn: number
  readonly spin: number
  readonly kind: 'cap' | 'trap' | 'bonus'
  readonly color: CapColor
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
  readonly gain: number
}

export type RoundEvent = 'caught' | 'trapped' | 'missed' | 'collapsed'

export type Round = {
  readonly board: Board
  readonly aim: number
  readonly pile: readonly PiledCap[]
  readonly falling: readonly FallingCap[]
  readonly loose: readonly LooseCap[]
  readonly scores: readonly Score[]
  readonly events: readonly RoundEvent[]
  readonly lives: number
  readonly caught: number
  readonly finalCount: number | null
  readonly wait: number
  readonly lastDrop: number
  readonly sink: number
  readonly shake: number
}

export const LIVES = 3
export const BONUS_CAPS = 3
export const SCORE_SECONDS = 0.9

const WIDEST_PLAY = 480
const NARROWEST_CAP = 64
const WIDEST_CAP = 88
const CAP_SHARE = 0.2
const GROUND_HEIGHT = 58
const EDGE_MARGIN = 4

const FIRST_WAIT = 1.2
const CATCHES_TO_TOP_PACE = 45
const CATCHES_BEFORE_TRAPS = 6
const CATCHES_BEFORE_BONUS = 10
const TRAP_LOSS = 5
const PLAIN_COLORS = ['blonde', 'amber', 'white', 'brown', 'black', 'blonde', 'amber'] as const

const GRAVITY = 1500
const PILE_TOP_SHARE = 0.34

const clamp = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value))
const around = (random: Random) => random() - 0.5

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
  }
}

export function startRound(board: Board): Round {
  const middle = board.width / 2
  return {
    board,
    aim: middle,
    pile: [{ x: middle, slip: 0, squash: 0, color: 'dark' }],
    falling: [],
    loose: [],
    scores: [],
    events: [],
    lives: LIVES,
    caught: 0,
    finalCount: null,
    wait: FIRST_WAIT,
    lastDrop: middle,
    sink: 0,
    shake: 0,
  }
}

export const capCountOf = ({ finalCount, pile }: Round): number => finalCount ?? pile.length

export const heightOf = ({ board, sink }: Round, place: number): number =>
  board.height - GROUND_HEIGHT - (place + 1) * board.capStep + sink

export const isInSight = (round: Round, place: number): boolean =>
  heightOf(round, place) < round.board.height + round.board.capWidth / 2

export const aimAt = (round: Round, aim: number): Round => ({ ...round, aim })

export function fitTo(round: Round, board: Board): Round {
  const { board: before } = round
  const across = (x: number) =>
    board.left + ((x - before.left) / before.playWidth) * board.playWidth
  const place = <Cap extends { readonly x: number }>(cap: Cap): Cap => ({
    ...cap,
    x: across(cap.x),
  })
  return {
    ...round,
    board,
    aim: across(round.aim),
    pile: round.pile.map(place),
    falling: round.falling.map((cap) => ({
      ...place(cap),
      y: (cap.y / before.height) * board.height,
    })),
  }
}

const paceOf = ({ caught }: Round) => Math.min(1, caught / CATCHES_TO_TOP_PACE)

const plainColor = (random: Random): CapColor =>
  PLAIN_COLORS[Math.floor(random() * PLAIN_COLORS.length)] ?? 'blonde'

function kindOf(round: Round, chance: number): FallingCap['kind'] {
  if (round.caught >= CATCHES_BEFORE_TRAPS && chance < 0.16 + paceOf(round) * 0.14) return 'trap'
  if (round.caught >= CATCHES_BEFORE_BONUS && chance > 0.93) return 'bonus'
  return 'cap'
}

const colorOf = (kind: FallingCap['kind'], random: Random): CapColor => {
  if (kind === 'trap') return 'trap'
  return kind === 'bonus' ? 'dark' : plainColor(random)
}

function dropPlace(round: Round, kind: FallingCap['kind'], random: Random): number {
  const { left, playWidth, capWidth } = round.board
  const margin = capWidth * 0.62
  const reach = playWidth * (0.45 + paceOf(round) * 0.4)
  const suits = (x: number) => {
    const distance = Math.abs(x - round.lastDrop)
    return kind === 'trap' ? distance > capWidth * 1.5 : distance < reach
  }
  let x = 0
  for (let tries = 0; tries < 8; tries += 1) {
    x = left + margin + random() * (playWidth - margin * 2)
    if (suits(x)) break
  }
  return x
}

function dropNext(round: Round, seconds: number, random: Random): Round {
  const wait = round.wait - seconds
  if (wait > 0) return { ...round, wait }
  const { board, falling } = round
  const pace = paceOf(round)
  const kind = kindOf(round, random())
  const x = dropPlace(round, kind, random)
  const next: FallingCap = {
    x,
    y: -board.capWidth,
    speed: board.height * (0.36 + pace * 0.42) * (0.94 + random() * 0.12),
    turn: random() * 6,
    spin: around(random) * 7,
    kind,
    color: colorOf(kind, random),
  }
  return {
    ...round,
    falling: [...falling, next],
    lastDrop: x,
    wait: 1.12 - pace * 0.6 + random() * 0.18,
  }
}

function followFinger(round: Round, seconds: number): Round {
  const { board, aim, sink } = round
  const edge = board.capWidth / 2 + EDGE_MARGIN
  const goal = clamp(aim, board.left + edge, board.left + board.playWidth - edge)
  const slide = 1 - 0.0000001 ** seconds
  const sway = 1 - 0.18 ** (seconds * 60)
  const lowestInSight = Math.floor(sink / board.capStep) - 1
  let below = 0
  const pile = round.pile.map((cap, place) => {
    const rest = below + cap.slip
    const swaying = place < lowestInSight ? rest : cap.x + (rest - cap.x) * sway
    const x = place === 0 ? cap.x + (goal - cap.x) * slide : swaying
    below = x
    return { ...cap, x, squash: Math.max(0, cap.squash - seconds * 6) }
  })
  return { ...round, pile }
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

const topOf = ({ pile, aim }: Round) => pile.at(-1)?.x ?? aim

function hitTrap(round: Round, cap: FallingCap, random: Random): Round {
  const from = Math.max(1, round.pile.length - TRAP_LOSS)
  const hit = throwOff(round, { from, force: 420 }, random)
  const bounced = { x: cap.x, y: cap.y, speedX: 160, speedY: -260, turn: 0, spin: 9 }
  return {
    ...hit,
    loose: [...hit.loose, { ...bounced, color: cap.color }],
    scores: [
      ...hit.scores,
      { x: topOf(round), y: cap.y - 30, age: 0, gain: from - round.pile.length },
    ],
    events: [...hit.events, 'trapped'],
    shake: 1,
  }
}

function pileUp(round: Round, slip: number, color: CapColor): Round {
  return { ...round, pile: [...round.pile, { x: topOf(round) + slip, slip, squash: 1, color }] }
}

function catchCap(round: Round, cap: FallingCap, random: Random): Round {
  const furthest = round.board.capWidth * 0.13
  const slip = clamp((cap.x - topOf(round)) * 0.3, -furthest, furthest)
  const caught: Round = {
    ...pileUp(round, slip, cap.color),
    caught: round.caught + 1,
    events: [...round.events, 'caught'],
  }
  if (cap.kind !== 'bonus') return caught
  const score = { x: topOf(round), y: cap.y - 30, age: 0, gain: BONUS_CAPS }
  return Array.from({ length: BONUS_CAPS - 1 }).reduce<Round>(
    (current) => pileUp(current, around(random) * 4, plainColor(random)),
    { ...caught, scores: [...round.scores, score] },
  )
}

function crossesTop(round: Round, before: number, { x, y }: FallingCap): boolean {
  const line = heightOf(round, round.pile.length - 1) - 6
  const isAbovePile = Math.abs(x - topOf(round)) < round.board.capWidth * 0.66
  return before <= line && y > line && isAbovePile
}

const moveFalling =
  (seconds: number, random: Random) =>
  (round: Round, cap: FallingCap): Round => {
    if (round.finalCount !== null) return round
    const moved = { ...cap, y: cap.y + cap.speed * seconds, turn: cap.turn + cap.spin * seconds }
    if (crossesTop(round, cap.y, moved)) {
      return cap.kind === 'trap' ? hitTrap(round, moved, random) : catchCap(round, moved, random)
    }
    if (moved.y <= round.board.height + round.board.capWidth) {
      return { ...round, falling: [...round.falling, moved] }
    }
    return cap.kind === 'trap' ? round : loseLife(round, random)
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

export function advance(round: Round, seconds: number, random: Random): Round {
  const settled = settle({ ...round, events: [] }, seconds)
  if (round.finalCount !== null) return settled
  const ready = followFinger(dropNext(settled, seconds, random), seconds)
  return ready.falling.reduce(moveFalling(seconds, random), { ...ready, falling: [] })
}
