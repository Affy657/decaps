import { describe, expect, it } from 'vitest'
import {
  advance,
  boardOf,
  capCountOf,
  heightOf,
  LIVES,
  startRound,
  type FallingCap,
  type Round,
} from './round'
import { SHOWER_SECONDS, SURPRISE_SECONDS } from './surprises'

const PHONE = boardOf(390, 844)
const FRAME = 1 / 60
const middle = () => 0.5
const first = () => 0

const roundWith = (facts: Partial<Round>): Round => ({
  ...startRound(PHONE),
  wait: 100,
  giftWait: 100,
  ...facts,
})

const above = (facts: Partial<FallingCap>): FallingCap => ({
  x: 195,
  y: heightOf(startRound(PHONE), 0) - 8,
  speed: 600,
  turn: 0,
  spin: 0,
  kind: 'cap',
  color: 'amber',
  isFree: false,
  ...facts,
})

const escaping = { y: PHONE.height + PHONE.capWidth }

const next = (facts: Partial<Round>, random = middle) => advance(roundWith(facts), FRAME, random)

function play(facts: Partial<Round>, seconds: number, random = middle): Round {
  let round = roundWith(facts)
  for (let frame = 0; frame < seconds * 60; frame += 1) round = advance(round, FRAME, random)
  return round
}

const fallenIn = (seconds: number, facts: Partial<Round>) => {
  const y = 100
  const round = play({ falling: [above({ x: 60, y, speed: 100 })], ...facts }, seconds)
  return (round.falling[0]?.y ?? 0) - y
}

const placesWith = (magnet: number, kind: FallingCap['kind']) => {
  const falling = [above({ x: 90, y: 300, speed: 200, kind })]
  return play({ magnet, falling }, 0.4).falling[0]?.x ?? 0
}

describe('a gift', () => {
  it('falls from time to time, never during a shower', () => {
    expect(next({ giftWait: 0 }).falling).toMatchObject([{ kind: 'slow', isFree: true }])
    expect(next({ giftWait: 0 }).giftWait).toBeGreaterThan(5)
    expect(next({ giftWait: 0, shower: 0.5 }).falling).toEqual([])
  })

  it('is a life only when one is missing', () => {
    expect(next({ giftWait: 0, lives: LIVES }, first).falling[0]?.kind).toBe('magnet')
    expect(next({ giftWait: 0, lives: LIVES - 1 }, first).falling[0]?.kind).toBe('heart')
  })

  it('costs nothing when it is missed', () => {
    const missed = next({ falling: [above({ ...escaping, kind: 'magnet', isFree: true })] })
    expect(missed).toMatchObject({ lives: LIVES, events: [], falling: [] })
  })

  it.each([
    { kind: 'magnet' as const, facts: { magnet: SURPRISE_SECONDS } },
    { kind: 'slow' as const, facts: { slow: SURPRISE_SECONDS } },
    { kind: 'heart' as const, facts: { lives: LIVES } },
  ])('gives what it shows when it lands on the pile: $kind', ({ kind, facts }) => {
    const round = next({ lives: LIVES - 1, falling: [above({ kind, isFree: true })] })
    expect(round).toMatchObject({ ...facts, events: ['gift'], scores: [{ gain: kind }] })
    expect(capCountOf(round)).toBe(1)
  })

  it('never gives more lives than a round has', () => {
    const round = next({ falling: [above({ kind: 'heart' }), above({ kind: 'heart' })] })
    expect(round.lives).toBe(LIVES)
  })
})

describe('the magnet', () => {
  it('brings the caps above the pile, and pushes the red ones away', () => {
    expect(placesWith(0, 'cap')).toBe(90)
    expect(placesWith(5, 'cap')).toBeGreaterThan(150)
    expect(placesWith(5, 'trap')).toBeLessThan(90)
  })

  it('never pushes a red cap off the board', () => {
    const falling = [above({ x: 45, y: 0, speed: 100, kind: 'trap' })]
    const { falling: later } = play({ magnet: 5, falling }, 3)
    expect(later[0]?.x).toBeGreaterThanOrEqual(PHONE.capWidth / 2)
  })

  it('wears off', () => {
    expect(play({ magnet: 1 }, 1.1).magnet).toBe(0)
  })
})

describe('the slow motion', () => {
  it('halves the speed of what falls, then wears off', () => {
    expect(fallenIn(1, { slow: 5 })).toBeCloseTo(fallenIn(1, {}) / 2, 0)
    expect(play({ slow: 1 }, 1.1).slow).toBe(0)
  })

  it('leaves the pile as quick as ever', () => {
    expect(Math.abs(play({ slow: 5, aim: 300 }, 0.1).top - 300)).toBeLessThan(6)
  })
})

describe('a shower', () => {
  it('starts once enough caps are caught, and says so', () => {
    expect(next({ caught: 13 }).shower).toBe(0)
    const round = next({ caught: 14 })
    expect(round.shower).toBe(SHOWER_SECONDS)
    expect(round).toMatchObject({ events: ['shower'], scores: [{ gain: 'shower' }] })
  })

  it('waits until no red cap is falling', () => {
    expect(next({ caught: 14, falling: [above({ y: 100, kind: 'trap' })] }).shower).toBe(0)
  })

  it('drops many caps, and none can be lost', () => {
    const falling = [above({ x: 20, y: 700 })]
    const round = play({ caught: 14, falling, aim: 43 }, SHOWER_SECONDS + 3)
    expect(round.lives).toBe(LIVES)
    expect(round.shower).toBe(0)
    const drops = play({ caught: 14 }, 2).falling
    expect(drops.length).toBeGreaterThan(5)
    expect(drops.every(({ kind, isFree }) => kind === 'cap' && isFree)).toBe(true)
  })

  it('fills the pile without making the game faster', () => {
    const round = next({ caught: 5, falling: [above({ isFree: true })] })
    expect(capCountOf(round)).toBe(2)
    expect(round.caught).toBe(5)
  })

  it('comes back later, not at once', () => {
    const after = play({ caught: 14 }, SHOWER_SECONDS + 1)
    expect(after.shower).toBe(0)
    expect(after.nextShower).toBeGreaterThan(30)
  })
})
