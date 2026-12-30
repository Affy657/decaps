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
  x: round.top,
  y: heightOf(round, round.pile.length - 1) - 8,
  speed: 600,
  turn: 0,
  color: 'amber',
  row: 0,
  isWanted: true,
  ...facts,
})

const withFalling = (round: Round, facts?: Partial<FallingCap>): Round => ({
  ...round,
  wait: 100,
  falling: [capAbove(round, facts)],
})

const start = (record?: number) => startRound(PHONE, { record, random: middle })

const roundOf = (capCount: number, facts: Partial<Round> = {}): Round => {
  const round = start()
  const [base] = round.pile
  if (base === undefined) throw new Error('A round starts with a cap.')
  return { ...round, pile: Array.from({ length: capCount }, () => base), ...facts }
}

const nextRow = (dropped: number, random: () => number = middle) =>
  advance(roundOf(2, { dropped, settled: dropped, wait: 0 }), FRAME, random)

const after = (round: Round, facts?: Partial<FallingCap>) =>
  advance(withFalling(round, { row: round.settled, ...facts }), FRAME, middle)

const wrong = { isWanted: false, color: 'black' } as const

const leaning = (capCount: number, slip: number): Round =>
  roundOf(capCount, {
    wait: 100,
    pile: Array.from({ length: capCount }, () => ({ x: 195, slip, squash: 0, color: 'amber' })),
  })

const escaping = { x: 20, y: PHONE.ground }

function timeToPile(round: Round): number {
  const [cap] = round.falling
  if (cap === undefined) throw new Error('No cap is falling.')
  return (heightOf(round, round.pile.length - 1) - cap.y) / cap.speed
}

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
    const round = start()
    expect(capCountOf(round)).toBe(1)
    expect(round.lives).toBe(LIVES)
    expect(round.pile[0]?.x).toBe(195)
    expect(round.falling).toEqual([])
  })

  it.each([568, 844, 956])('leaves room for the finger under the pile, on %i pixels', (height) => {
    const round = startRound(boardOf(390, height), { random: middle })
    expect(heightOf(round, 0)).toBeLessThan(height * 0.72)
    expect(heightOf(round, 0)).toBeGreaterThan(height * 0.65)
  })

  it('drops a first row from above after a moment, with the wanted cap in it', () => {
    expect(play(start(), 0.5).falling).toHaveLength(0)
    const round = play(start(), 0.7)
    expect(round.falling).toHaveLength(2)
    expect(round.falling.filter(({ isWanted }) => isWanted)).toMatchObject([
      { color: round.queue[0], row: 0 },
    ])
    round.falling.forEach(({ y }) => expect(y).toBeLessThan(PHONE.height / 4))
  })

  it('brings the pile under the finger, whole', () => {
    const round = play(aimAt(roundOf(5, { wait: 100 }), 300), 2)
    round.pile.forEach(({ x }) => expect(x).toBeCloseTo(300, 0))
  })

  it.each([0, -0.002])('stays where it is when a picture comes %d seconds later', (seconds) => {
    const aimed = aimAt(roundOf(3), 300)
    expect(advance({ ...aimed, events: ['caught'] }, seconds, middle)).toEqual(aimed)
  })

  it.each([1, 10, 40])('answers the finger at once with a pile of %i', (capCount) => {
    const round = play(aimAt(roundOf(capCount, { wait: 100 }), 300), 0.1)
    expect(Math.abs(round.top - 300)).toBeLessThan(6)
    expect(Math.abs((round.pile.at(-1)?.x ?? 0) - 300)).toBeLessThan(6)
  })

  it('puts the top of a leaning pile under the finger, since that is what catches', () => {
    const round = play(aimAt(leaning(20, 8), 60), 2)
    expect(round.pile.at(-1)?.x).toBeCloseTo(60, 0)
  })

  it('straightens the bottom of the pile, so that it never leans off the screen', () => {
    const { pile } = play(leaning(60, 10), 3)
    expect(Math.abs((pile[0]?.x ?? 0) - (pile.at(-1)?.x ?? 0))).toBeLessThan(PHONE.capWidth)
  })

  it('bends a high pile while it moves, then stands it up again', () => {
    const moving = play(aimAt(roundOf(20, { wait: 100 }), 330), 0.05)
    expect(Math.abs((moving.pile[0]?.x ?? 0) - moving.top)).toBeGreaterThan(3)
    const still = play(moving, 2)
    expect(still.pile[0]?.x).toBeCloseTo(330, 0)
  })

  it.each([
    { finger: -500, edge: PHONE.capWidth / 2 + 4 },
    { finger: 5000, edge: PHONE.width - PHONE.capWidth / 2 - 4 },
  ])('keeps the pile on the screen when the finger is at $finger', ({ finger, edge }) => {
    const aimed = aimAt(roundOf(1, { wait: 100 }), finger)
    expect(aimed.aim).toBe(edge)
    expect(play(aimed, 2).pile[0]?.x).toBeCloseTo(edge, 0)
  })

  it('adds a caught cap to the pile, slipped towards where it landed', () => {
    const round = roundOf(1)
    const caught = advance(withFalling(round, { x: 205 }), FRAME, middle)
    expect(capCountOf(caught)).toBe(2)
    expect(caught.pile.at(-1)).toMatchObject({ x: 205, slip: 3, color: 'amber' })
    expect(play({ ...caught, wait: 100 }, 1).pile.at(-1)?.x).toBeCloseTo(195, 0)
    expect(caught.events).toEqual(['caught'])
    expect(caught.falling).toEqual([])
  })

  it('never lets a cap slip off the one below', () => {
    const caught = advance(withFalling(roundOf(1), { x: 245 }), FRAME, middle)
    expect(caught.pile.at(-1)?.slip).toBeCloseTo(PHONE.capWidth * 0.13)
  })

  it('moves the queue on once the wanted cap is caught', () => {
    const round = roundOf(1)
    const caught = after(round)
    expect(caught).toMatchObject({ settled: 1, lives: LIVES, gone: round.queue[0] })
    expect(caught.queue.slice(0, -1)).toEqual(round.queue.slice(1))
    expect(caught.drops.length).toBeGreaterThan(0)
  })

  it('takes a life as soon as the wanted cap can no longer be caught, and moves on', () => {
    const beside = after(roundOf(1), { x: 20 })
    expect(beside).toMatchObject({ lives: LIVES, events: [], settled: 0 })
    const missed = after(roundOf(1), escaping)
    expect(missed).toMatchObject({ lives: LIVES - 1, events: ['missed'], settled: 1 })
    expect(missed.falling).toHaveLength(1)
    expect(play({ ...missed, wait: 100 }, 1)).toMatchObject({ lives: LIVES - 1, falling: [] })
  })

  it('takes a life for a wrong cap, which bounces off the pile', () => {
    const refused = after(roundOf(5), wrong)
    expect(refused).toMatchObject({ lives: LIVES - 1, events: ['wrong'], settled: 1, falling: [] })
    expect(refused.scores).toMatchObject([{ kind: 'wrong' }])
    expect(refused.loose).toMatchObject([{ color: 'black' }])
    expect(capCountOf(refused)).toBe(5)
  })

  it('takes no life for a wrong cap left to fall', () => {
    expect(after(roundOf(1), { ...wrong, ...escaping })).toMatchObject({
      lives: LIVES,
      events: [],
      settled: 0,
    })
  })

  it('takes one life at most for a row', () => {
    const refused = after(roundOf(5), wrong)
    const wanted = { ...capAbove(refused, escaping), row: 0 }
    const later = advance({ ...refused, wait: 100, falling: [wanted] }, FRAME, middle)
    expect(later).toMatchObject({ lives: LIVES - 1, settled: 1, events: [] })
  })

  it('lets the rest of a row go past the pile once its cap is caught', () => {
    const round = after(roundOf(5))
    const rest = { ...capAbove(round, wrong), row: 0 }
    const later = advance({ ...round, wait: 100, falling: [rest] }, FRAME, middle)
    expect(later).toMatchObject({ lives: LIVES, events: [] })
    expect(later.falling).toHaveLength(1)
  })

  it('still catches the wanted cap when the pile slides under it just in time', () => {
    const { capWidth, capStep } = PHONE
    const line = heightOf(roundOf(3), 2)
    expect(after(roundOf(3), { y: line + capStep / 2 }).events).toEqual(['caught'])
    expect(after(roundOf(3), { y: line + capWidth / 2 }).events).toEqual(['missed'])
    expect(after(roundOf(3), { ...wrong, y: line + capStep / 2 }).events).toEqual([])
  })

  it('says once that the record is beaten, when the pile goes past it', () => {
    const level = advance(withFalling(roundOf(9, { record: 10 })), FRAME, middle)
    expect(level.events).toEqual(['caught'])
    const beaten = after(level)
    expect(beaten.events).toEqual(['caught', 'beaten'])
    expect(beaten.scores).toMatchObject([{ kind: 'beaten' }])
    expect(after(beaten).events).toEqual(['caught'])
  })

  it('makes no fuss of the first round ever, which has no record to beat', () => {
    expect(advance(withFalling(roundOf(1)), FRAME, middle).events).toEqual(['caught'])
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

  it('ends on a wrong cap too', () => {
    const over = after(roundOf(8, { lives: 1 }), wrong)
    expect(over).toMatchObject({ lives: 0, events: ['wrong', 'collapsed'], pile: [] })
    expect(capCountOf(over)).toBe(8)
  })

  it('goes down with a high pile, so that its top stays in sight', () => {
    const high = play(roundOf(300, { wait: 100 }), 4)
    const top = heightOf(high, 299)
    expect(top).toBeGreaterThan(PHONE.height * 0.4)
    expect(top).toBeLessThan(PHONE.height * 0.8)
    expect(advance(withFalling(high), FRAME, middle).events).toEqual(['caught'])
  })

  it('drops two caps at a time, then three once the member has got the hang of it', () => {
    expect(nextRow(5).falling).toHaveLength(2)
    expect(nextRow(6).falling).toHaveLength(3)
  })

  it('goes faster and faster, up to a limit', () => {
    const speeds = [0, 20, 60, 900, 2000].map((dropped) => nextRow(dropped).falling[0]?.speed ?? 0)
    expect(speeds[1]).toBeGreaterThan(speeds[0] ?? 0)
    expect(speeds[2]).toBeGreaterThan(speeds[1] ?? 0)
    expect(speeds[3]).toBeGreaterThan(speeds[2] ?? 0)
    expect(speeds[4]).toBe(speeds[3])
    expect(nextRow(45).wait).toBeLessThan(nextRow(0).wait)
  })

  it.each([320, 390, 480])(
    'leaves room for one cap between two of a row, on %i pixels',
    (width) => {
      const board = boardOf(width, 844)
      const round = { ...startRound(board, { random: middle }), dropped: 9, settled: 9, wait: 0 }
      const places = advance(round, FRAME, middle).falling.map(({ x }) => x)
      expect(places[0]).toBeGreaterThan(board.capWidth / 2)
      expect(places[2]).toBeLessThan(width - board.capWidth / 2)
      expect((places[1] ?? 0) - (places[0] ?? 0)).toBeGreaterThan(board.capWidth * 1.4)
    },
  )

  it('waits before it drops a row whose cap is not in the queue yet', () => {
    const round = roundOf(2, { wait: 0 })
    const ahead = { ...round, dropped: round.queue.length }
    expect(advance(ahead, FRAME, middle).falling).toEqual([])
  })

  it('shows what a cap changed, then lets it go', () => {
    const refused = after(roundOf(12), wrong)
    expect(refused.shake).toBeGreaterThan(0)
    expect(play({ ...refused, wait: 100 }, 1)).toMatchObject({ scores: [], shake: 0 })
  })

  const LANDSCAPE = boardOf(844, 390)

  it('keeps its caps across the board when the phone turns', () => {
    const turned = fitTo(withFalling(roundOf(3), { x: 390 }), LANDSCAPE)
    expect(turned.pile[0]?.x).toBe(422)
    expect(turned.falling[0]?.x).toBe(662)
    expect(turned.aim).toBe(422)
  })

  it.each([
    { from: PHONE, to: LANDSCAPE, capCount: 3 },
    { from: PHONE, to: LANDSCAPE, capCount: 40 },
    { from: LANDSCAPE, to: PHONE, capCount: 3 },
    { from: LANDSCAPE, to: PHONE, capCount: 40 },
  ])(
    'leaves as much time to catch a cap on $capCount others once the phone turned to $to.width',
    ({ from, to, capCount }) => {
      const settled = play(roundOf(capCount, { board: from, wait: 100 }), 5)
      const round = withFalling(settled, { y: 40, speed: 300 })
      const turned = fitTo(round, to)
      expect(timeToPile(turned)).toBeCloseTo(timeToPile(round))
      expect(turned.falling[0]?.speed).toBeCloseTo((300 * to.height) / from.height)
    },
  )
})
