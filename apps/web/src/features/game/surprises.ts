import type { CapColor, FallingCap, Random, Round } from './round'

export type Gift = 'magnet' | 'slow' | 'heart'

export const GIFTS: readonly Gift[] = ['heart', 'magnet', 'slow']
export const FULL_LIVES = 3
export const SURPRISE_SECONDS = 6
export const SHOWER_SECONDS = 6
export const CATCHES_BEFORE_SHOWER = 14
export const FIRST_GIFT_WAIT = 7

const CATCHES_BETWEEN_SHOWERS = 24
const GIFT_WAIT = 9
const GIFT_SPEED = 0.34
const SHOWER_GAP = 0.2
const SHOWER_REST = 0.9
const SHOWER_SPEED = 0.72
const SHOWER_REACH = 0.34
const SHOWER_SWING = 1.5
const SLOWNESS = 0.5
const PULL = 5
const PUSH = 70
const PULL_FROM = 0.15

const GIFT_KINDS: ReadonlySet<FallingCap['kind']> = new Set(GIFTS)

export const isGift = (kind: FallingCap['kind']): kind is Gift => GIFT_KINDS.has(kind)

export const fallSecondsOf = ({ slow }: Round, seconds: number): number =>
  slow > 0 ? seconds * SLOWNESS : seconds

export function wearOff(round: Round, seconds: number): Round {
  return {
    ...round,
    magnet: Math.max(0, round.magnet - seconds),
    slow: Math.max(0, round.slow - seconds),
    shower: Math.max(0, round.shower - fallSecondsOf(round, seconds)),
  }
}

export function startShower(round: Round): Round {
  const { board, falling, caught, nextShower } = round
  if (caught < nextShower || falling.some(({ kind }) => kind === 'trap')) return round
  const announcement = {
    x: board.width / 2,
    y: board.height * 0.36,
    age: 0,
    gain: 'shower',
  } as const
  return {
    ...round,
    shower: SHOWER_SECONDS,
    showerWait: 0,
    nextShower: caught + CATCHES_BETWEEN_SHOWERS,
    falling: falling.map(freeOf),
    scores: [...round.scores, announcement],
    events: [...round.events, 'shower'],
  }
}

const freeOf = ({ x, y, speed, turn, spin, kind, color }: FallingCap): FallingCap => ({
  x,
  y,
  speed,
  turn,
  spin,
  kind,
  color,
  isFree: true,
})

export function pourShower(round: Round, seconds: number, color: () => CapColor): Round {
  const showerWait = round.showerWait - seconds
  if (showerWait > 0 || round.shower < SHOWER_REST) return { ...round, showerWait }
  const { board, shower } = round
  const swing = Math.sin((SHOWER_SECONDS - shower) * SHOWER_SWING)
  const drop: FallingCap = {
    x: board.left + board.playWidth * (0.5 + swing * SHOWER_REACH),
    y: -board.capWidth,
    speed: board.height * SHOWER_SPEED,
    turn: 0,
    spin: 4,
    kind: 'cap',
    color: color(),
    isFree: true,
  }
  return { ...round, showerWait: SHOWER_GAP, falling: [...round.falling, drop] }
}

export function dropGift(round: Round, seconds: number, random: Random): Round {
  const giftWait = round.giftWait - seconds
  if (giftWait > 0 || round.shower > 0) return { ...round, giftWait }
  const { board, lives } = round
  const useful = GIFTS.filter((gift) => gift !== 'heart' || lives < FULL_LIVES)
  const margin = board.capWidth * 0.7
  const gift: FallingCap = {
    x: board.left + margin + random() * (board.playWidth - margin * 2),
    y: -board.capWidth,
    speed: board.height * GIFT_SPEED,
    turn: 0,
    spin: 1,
    kind: useful[Math.floor(random() * useful.length)] ?? 'slow',
    color: 'dark',
    isFree: true,
  }
  return { ...round, giftWait: GIFT_WAIT + random() * 4, falling: [...round.falling, gift] }
}

export function openGift(round: Round, gift: Gift, y: number): Round {
  const opened: Round = {
    ...round,
    scores: [...round.scores, { x: round.top, y, age: 0, gain: gift }],
    events: [...round.events, 'gift'],
  }
  if (gift === 'heart') return { ...opened, lives: Math.min(FULL_LIVES, round.lives + 1) }
  return { ...opened, [gift]: SURPRISE_SECONDS }
}

export function attract(round: Round, { x, y, kind }: FallingCap, seconds: number): number {
  const { board, magnet, top } = round
  if (magnet === 0 || y < board.height * PULL_FROM) return x
  if (kind !== 'trap') return x + (top - x) * (1 - Math.exp(-seconds * PULL))
  const edge = board.capWidth / 2
  const away = x + (x < top ? -PUSH : PUSH) * seconds
  return Math.max(board.left + edge, Math.min(board.left + board.playWidth - edge, away))
}
