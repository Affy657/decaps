import { describe, expect, it } from 'vitest'
import {
  advance,
  aimAt,
  boardOf,
  capCountOf,
  fitTo,
  heightOf,
  LIVES,
  startRound,
  type FallingCap,
  type Round,
} from './round'

const PHONE = boardOf(390, 844)
const FRAME = 1 / 60
const middle = () => 0.5

const capAbove = (round: Round, facts: Partial<FallingCap> = {}): FallingCap => ({
  x: round.pile.at(-1)?.x ?? 0,
  y: heightOf(round, round.pile.length - 1) - 8,
  speed: 600,
  turn: 0,
  spin: 0,
  kind: 'cap',
  color: 'amber',
  ...facts,
})

const withFalling = (round: Round, facts?: Partial<FallingCap>): Round => ({
  ...round,
  wait: 100,
  falling: [capAbove(round, facts)],
})

const roundOf = (capCount: number, facts: Partial<Round> = {}): Round => {
  const round = startRound(PHONE)
  const [base] = round.pile
  if (base === undefined) throw new Error('A round starts with a cap.')
  return { ...round, pile: Array.from({ length: capCount }, () => base), ...facts }
}

const hitByTrap = (capCount: number) =>
  advance(withFalling(roundOf(capCount), { kind: 'trap' }), FRAME, middle)

const nextDrop = (caught: number, random: () => number = middle) =>
  advance(roundOf(2, { caught, wait: 0 }), FRAME, random)

const kindAfter = (caught: number, chance: number) =>
  nextDrop(caught, () => chance).falling[0]?.kind

const escaping = { y: PHONE.height + PHONE.capWidth }

function play(round: Round, seconds: number, random: () => number = middle): Round {
  let current = round
  for (let frame = 0; frame < seconds * 60; frame += 1) current = advance(current, FRAME, random)
  return current
}

describe('the board', () => {
  it('fills a phone, and stays as narrow as one on a computer', () => {
    expect(boardOf(320, 568)).toMatchObject({ left: 0, playWidth: 320, capWidth: 64 })
    expect(boardOf(1280, 800)).toMatchObject({ left: 400, playWidth: 480, capWidth: 88 })
  })
})

describe('a round', () => {
  it('starts with one cap in the middle and every life', () => {
    const round = startRound(PHONE)
    expect(capCountOf(round)).toBe(1)
    expect(round.lives).toBe(LIVES)
    expect(round.pile[0]?.x).toBe(195)
    expect(round.falling).toEqual([])
  })

  it('drops a first cap from above after a moment', () => {
    expect(play(startRound(PHONE), 1).falling).toHaveLength(0)
    const [cap] = play(startRound(PHONE), 1.3).falling
    expect(cap).toMatchObject({ kind: 'cap' })
    expect(cap?.y).toBeLessThan(PHONE.height / 4)
  })

  it('brings the pile under the finger, whole', () => {
    const round = play(aimAt(roundOf(5, { wait: 100 }), 300), 2)
    round.pile.forEach(({ x }) => expect(x).toBeCloseTo(300, 0))
  })

  it.each([
    { finger: -500, edge: PHONE.capWidth / 2 + 4 },
    { finger: 5000, edge: PHONE.width - PHONE.capWidth / 2 - 4 },
  ])('keeps the pile on the screen when the finger is at $finger', ({ finger, edge }) => {
    const round = play(aimAt(roundOf(1, { wait: 100 }), finger), 2)
    expect(round.pile[0]?.x).toBeCloseTo(edge, 0)
  })

  it('adds a caught cap to the pile, slipped towards where it landed', () => {
    const round = roundOf(1)
    const caught = advance(withFalling(round, { x: 205 }), FRAME, middle)
    expect(capCountOf(caught)).toBe(2)
    expect(caught.pile.at(-1)).toMatchObject({ x: 198, color: 'amber' })
    expect(caught.events).toEqual(['caught'])
    expect(caught.falling).toEqual([])
  })

  it('never lets a cap slip off the one below', () => {
    const caught = advance(withFalling(roundOf(1), { x: 245 }), FRAME, middle)
    expect(caught.pile.at(-1)?.slip).toBeCloseTo(PHONE.capWidth * 0.13)
  })

  it('misses a cap that falls beside the pile, and takes a life once it is gone', () => {
    const beside = advance(withFalling(roundOf(1), { x: 20 }), FRAME, middle)
    expect(beside).toMatchObject({ lives: LIVES, events: [] })
    const gone = advance(withFalling(roundOf(1), escaping), FRAME, middle)
    expect(gone).toMatchObject({ lives: LIVES - 1, events: ['missed'], falling: [] })
  })

  it('takes no life for a red cap left to fall', () => {
    const gone = advance(withFalling(roundOf(1), { ...escaping, kind: 'trap' }), FRAME, middle)
    expect(gone).toMatchObject({ lives: LIVES, events: [], falling: [] })
  })

  it('loses five caps to a red one', () => {
    const trapped = advance(withFalling(roundOf(12), { kind: 'trap' }), FRAME, middle)
    expect(capCountOf(trapped)).toBe(7)
    expect(trapped).toMatchObject({ lives: LIVES, events: ['trapped'] })
    expect(trapped.scores).toMatchObject([{ gain: -5 }])
    expect(trapped.loose).toHaveLength(6)
  })

  it('always leaves the first cap to a pile hit by a red one', () => {
    expect(capCountOf(hitByTrap(3))).toBe(1)
    expect(hitByTrap(3).scores).toMatchObject([{ gain: -2 }])
    expect(capCountOf(hitByTrap(1))).toBe(1)
    expect(hitByTrap(1).scores).toMatchObject([{ gain: 0 }])
  })

  it('gains three caps with a golden one', () => {
    const round = advance(withFalling(roundOf(4), { kind: 'bonus' }), FRAME, middle)
    expect(capCountOf(round)).toBe(7)
    expect(round.scores).toMatchObject([{ gain: 3 }])
  })

  it('ends when the last life goes, with the whole pile thrown in the air', () => {
    const over = advance(withFalling(roundOf(8, { lives: 1 }), escaping), FRAME, middle)
    expect(over).toMatchObject({ lives: 0, events: ['missed', 'collapsed'], pile: [], falling: [] })
    expect(over.loose).toHaveLength(8)
    expect(capCountOf(over)).toBe(8)
  })

  it('stops there: the caps come down and nothing else falls', () => {
    const over = advance(withFalling(roundOf(8, { lives: 1 }), escaping), FRAME, middle)
    const later = play({ ...over, wait: 0 }, 4)
    expect(later).toMatchObject({ loose: [], falling: [], lives: 0, events: [] })
    expect(capCountOf(later)).toBe(8)
  })

  it('counts one end when two caps escape at once', () => {
    const round = withFalling(roundOf(2, { lives: 1 }), escaping)
    const over = advance({ ...round, falling: [...round.falling, ...round.falling] }, FRAME, middle)
    expect(over).toMatchObject({ lives: 0, events: ['missed', 'collapsed'] })
  })

  it('goes down with a high pile, so that its top stays in sight', () => {
    const high = play(roundOf(300, { wait: 100 }), 4)
    const top = heightOf(high, 299)
    expect(top).toBeGreaterThan(PHONE.height * 0.4)
    expect(top).toBeLessThan(PHONE.height * 0.8)
    expect(advance(withFalling(high), FRAME, middle).events).toEqual(['caught'])
  })

  it('only drops red and golden caps once the member has got the hang of it', () => {
    expect(kindAfter(5, 0.01)).toBe('cap')
    expect(kindAfter(6, 0.01)).toBe('trap')
    expect(kindAfter(9, 0.99)).toBe('cap')
    expect(kindAfter(10, 0.99)).toBe('bonus')
  })

  it('goes faster and faster, up to a limit', () => {
    const speeds = [0, 20, 45, 400].map((caught) => nextDrop(caught).falling[0]?.speed ?? 0)
    expect(speeds[1]).toBeGreaterThan(speeds[0] ?? 0)
    expect(speeds[2]).toBeGreaterThan(speeds[1] ?? 0)
    expect(speeds[3]).toBe(speeds[2])
    expect(nextDrop(45).wait).toBeLessThan(nextDrop(0).wait)
  })

  it('drops every cap within reach of the last one, on the board', () => {
    let seed = 7
    const random = () => {
      seed = (seed * 16_807) % 2_147_483_647
      return seed / 2_147_483_647
    }
    let round = startRound(PHONE)
    const drops: number[] = []
    for (let frame = 0; frame < 3000; frame += 1) {
      round = { ...advance(round, FRAME, random), lives: LIVES }
      const last = round.falling.at(-1)
      if (last !== undefined && last.x !== drops.at(-1)) drops.push(last.x)
    }
    expect(drops.length).toBeGreaterThan(20)
    expect(Math.min(...drops)).toBeGreaterThan(PHONE.capWidth / 2)
    expect(Math.max(...drops)).toBeLessThan(PHONE.width - PHONE.capWidth / 2)
  })

  it('shows what a cap changed, then lets it go', () => {
    const trapped = advance(withFalling(roundOf(12), { kind: 'trap' }), FRAME, middle)
    expect(trapped.shake).toBeGreaterThan(0)
    expect(play({ ...trapped, wait: 100 }, 1)).toMatchObject({ scores: [], shake: 0 })
  })

  it('keeps its caps in place on the board when the phone turns', () => {
    const round = withFalling(roundOf(3), { x: 390, y: 422 })
    const turned = fitTo(round, boardOf(844, 390))
    expect(turned.pile[0]?.x).toBe(422)
    expect(turned.falling[0]).toMatchObject({ x: 662, y: 195 })
    expect(turned.aim).toBe(422)
  })
})
