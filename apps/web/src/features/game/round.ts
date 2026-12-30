import { SIDE_CAP_STEP, SIDE_CAP_WIDTH } from '@/shared/components/Cap/capShapes'
import { moveOn, rowWith, startQueue, type QueueColor, type Random } from './queue'
import { fallBack, splashAt, type Drop } from './splash'

export type Board = {
  readonly width: number
  readonly height: number
  readonly left: number
  readonly playWidth: number
  readonly capWidth: number
  readonly capStep: number
  readonly ground: number
}

export type CapColor = QueueColor | 'dark'

export type FallingCap = {
  readonly x: number
  readonly y: number
  readonly speed: number
  readonly turn: number
  readonly color: QueueColor
  readonly row: number
  readonly isWanted: boolean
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
  readonly kind: 'beaten' | 'wrong'
}

export type RoundEvent = 'caught' | 'beaten' | 'wrong' | 'missed' | 'collapsed'

export type Round = {
  readonly board: Board
  readonly aim: number
  readonly top: number
  readonly sway: number
  readonly pile: readonly PiledCap[]
  readonly falling: readonly FallingCap[]
  readonly loose: readonly LooseCap[]
  readonly scores: readonly Score[]
  readonly drops: readonly Drop[]
  readonly queue: readonly QueueColor[]
  readonly gone: QueueColor | null
  readonly settled: number
  readonly dropped: number
  readonly events: readonly RoundEvent[]
  readonly lives: number
  readonly record: number
  readonly finalCount: number | null
  readonly wait: number
  readonly sink: number
  readonly shake: number
}

export const LIVES = 3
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
const ROWS_TO_FULL_PACE = 45
const LATE_PACE = 1.6
const ROWS_OF_TWO = 6
const TILT = 0.4

const FOLLOW_SECONDS = 0.025
const EASE_SECONDS = 0.08
const SWAY_SECONDS = 0.05
const SWAY_REACH = 0.03
const CAPS_TO_FULL_SWAY = 14
const STRAIGHTENING = 0.85
const CATCH_REACH = 0.66
const LATE_CATCH = 0.3

const GRAVITY = 1500
const BOUNCE = { speedX: 160, speedY: -260, spin: 9 }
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

type Start = { readonly record?: number | undefined; readonly random: Random }

export function startRound(board: Board, { record = FIRST_CAP, random }: Start): Round {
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
    drops: [],
    queue: startQueue(random),
    gone: null,
    settled: 0,
    dropped: 0,
    events: [],
    lives: LIVES,
    record,
    finalCount: null,
    wait: FIRST_WAIT,
    sink: 0,
    shake: 0,
  }
}

export const capCountOf = ({ finalCount, pile }: Round): number => finalCount ?? pile.length

export const heightOf = ({ board, sink }: Round, place: number): number =>
  board.ground - (place + 1) * board.capStep + sink

const lineOf = (round: Round): number => heightOf(round, round.pile.length - 1)

const restOf = (board: Board, capCount: number): number =>
  Math.max(0, capCount * board.capStep - board.height * PILE_TOP_SHARE)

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
    pile: round.pile.map(place),
    sink: restOf(board, round.pile.length),
  }
  const taller = board.height / before.height
  const falling = round.falling.map((cap) => ({
    ...place(cap),
    y: lineOf(turned) - (lineOf(round) - cap.y) * taller,
    speed: cap.speed * taller,
  }))
  return aimAt({ ...turned, falling }, across(round.aim))
}

const paceOf = ({ dropped }: Round) => Math.min(LATE_PACE, dropped / ROWS_TO_FULL_PACE)

const sharesOf = ({ dropped }: Round): readonly number[] =>
  dropped < ROWS_OF_TWO ? [0.14, 0.86] : [0, 0.5, 1]

function dropNext(round: Round, seconds: number, random: Random): Round {
  const wait = round.wait - seconds
  if (wait > 0) return { ...round, wait }
  const { board, falling, queue, settled, dropped } = round
  const wanted = queue[dropped - settled]
  if (wanted === undefined) return round
  const pace = paceOf(round)
  const margin = board.capWidth * 0.62
  const shares = sharesOf(round)
  const colors = rowWith(wanted, shares.length, random)
  const row = colors.map((color, place): FallingCap => ({
    x: board.left + margin + (board.playWidth - margin * 2) * (shares[place] ?? 0),
    y: -board.capWidth,
    speed: board.height * (0.4 + pace * 0.32),
    turn: around(random) * TILT,
    color,
    row: dropped,
    isWanted: color === wanted,
  }))
  return {
    ...round,
    falling: [...falling, ...row],
    dropped: dropped + 1,
    wait: 1.35 - pace * 0.5,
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

const settleRow = (round: Round, random: Random): Round => ({
  ...round,
  gone: round.queue[0] ?? null,
  queue: moveOn(round.queue, random),
  settled: round.settled + 1,
})

function loseLife(round: Round, event: 'missed' | 'wrong', random: Random): Round {
  const lives = round.lives - 1
  const lost: Round = {
    ...settleRow(round, random),
    lives,
    shake: 1,
    events: [...round.events, event],
  }
  if (lives > 0) return lost
  return {
    ...throwOff(lost, { from: 0, force: 520 }, random),
    falling: [],
    finalCount: round.pile.length,
    events: [...lost.events, 'collapsed'],
  }
}

function refuse(round: Round, { x, y, turn, color }: FallingCap, random: Random): Round {
  const speedX = x < round.top ? -BOUNCE.speedX : BOUNCE.speedX
  return loseLife(
    {
      ...round,
      loose: [...round.loose, { x, y, turn, color, ...BOUNCE, speedX }],
      scores: [...round.scores, { x: round.top, y: y - 30, age: 0, kind: 'wrong' }],
    },
    'wrong',
    random,
  )
}

function celebrateRecord(round: Round, y: number): Round {
  const { record, pile, top } = round
  if (record === FIRST_CAP || pile.length !== record + 1) return round
  return {
    ...round,
    scores: [{ x: top, y, age: 0, kind: 'beaten' }],
    events: [...round.events, 'beaten'],
  }
}

function catchCap(round: Round, { x, y, color }: FallingCap, random: Random): Round {
  const { top, board, pile } = round
  const furthest = board.capWidth * 0.13
  const slip = clamp((x - top) * 0.3, -furthest, furthest)
  const caught: Round = {
    ...settleRow(round, random),
    pile: [...pile, { x, slip, squash: 1, color }],
    drops: [...round.drops, ...splashAt({ x: top, y, width: board.capWidth }, random)],
    events: [...round.events, 'caught'],
  }
  return celebrateRecord(caught, y - 30)
}

type Fall = { readonly cap: FallingCap; readonly before: number }

const crosses = (line: number, { cap, before }: Fall) => before <= line && cap.y > line

function moveNext(round: Round, fall: Fall, random: Random): Round | null {
  const { cap, before } = fall
  const { board, top } = round
  const line = lineOf(round) - 6
  const lowest = line + board.capWidth * LATE_CATCH
  const isAbovePile = Math.abs(cap.x - top) < board.capWidth * CATCH_REACH
  if (!cap.isWanted) return isAbovePile && crosses(line, fall) ? refuse(round, cap, random) : null
  if (isAbovePile && before <= lowest && cap.y > line) return catchCap(round, cap, random)
  if (cap.y <= lowest) return null
  return loseLife({ ...round, falling: [...round.falling, cap] }, 'missed', random)
}

const moveFalling =
  (seconds: number, random: Random) =>
  (round: Round, cap: FallingCap): Round => {
    if (round.finalCount !== null) return round
    const moved = { ...cap, y: cap.y + cap.speed * seconds }
    const settled =
      cap.row === round.settled ? moveNext(round, { cap: moved, before: cap.y }, random) : null
    if (settled !== null) return settled
    if (moved.y > round.board.ground + round.board.capWidth) return round
    return { ...round, falling: [...round.falling, moved] }
  }

function settle(round: Round, seconds: number): Round {
  const { board, pile, sink } = round
  return {
    ...round,
    sink: sink + (restOf(board, pile.length) - sink) * (1 - 0.02 ** seconds),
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
    drops: fallBack(round.drops, seconds),
    scores: round.scores
      .map((score) => ({ ...score, age: score.age + seconds }))
      .filter(({ age }) => age < SCORE_SECONDS),
  }
}

export function advance(round: Round, seconds: number, random: Random): Round {
  if (seconds <= 0) return { ...round, events: [] }
  const settled = settle({ ...round, events: [] }, seconds)
  if (round.finalCount !== null) return settled
  const ready = followFinger(dropNext(settled, seconds, random), seconds)
  return ready.falling.reduce(moveFalling(seconds, random), { ...ready, falling: [] })
}
