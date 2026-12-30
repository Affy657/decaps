import { sequenceFrom } from '../../sequence'

const CAP_COUNT = 34
const COLORS = ['blonde', 'amber', 'red', 'brown', 'white'] as const
const FALL = 110
const LOWEST = 12
const HIGHEST = 48
const WIDEST = 72
const LATEST = 0.05

const next = sequenceFrom(11)
const between = (from: number, to: number) => from + (to - from) * next()

const LONGEST_FLIGHT = Math.sqrt(HIGHEST) + Math.sqrt(HIGHEST + FALL)
const shareOf = (height: number) => (Math.sqrt(height) / LONGEST_FLIGHT) * (1 - LATEST)

export const CAP_THROWS = Array.from({ length: CAP_COUNT }, (_, place) => {
  const up = between(LOWEST, HIGHEST)
  return {
    color: COLORS[place % COLORS.length],
    up,
    across: between(-WIDEST, WIDEST),
    rise: shareOf(up),
    drop: shareOf(up + FALL),
    late: between(0, LATEST),
    size: between(6, 11.5),
    turn: between(400, 1000) * (next() < 0.5 ? -1 : 1),
  }
})
