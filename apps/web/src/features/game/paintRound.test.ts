import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubPen } from '@/shared/test/pen'
import { paintRound, type Paints } from './paintRound'
import { boardOf, startRound, type FallingCap, type Round } from './round'

const PAINTS: Paints = {
  blonde: 'blonde',
  white: 'white',
  amber: 'amber',
  red: 'red',
  brown: 'brown',
  black: 'black',
  trap: 'trap',
  dark: 'dark',
  outline: 'outline',
  line: 'line',
  text: 'text',
  bonus: 'bonus',
  shadow: 'shadow',
  font: 'Titan One',
}

const WORDS = {
  spared: 'Ouf',
  beaten: 'Record !',
  record: 'Record 12',
  magnet: 'Aimant !',
  slow: 'Ralenti !',
  heart: 'Une vie !',
  shower: 'Averse !',
}

const falling = (facts: Partial<FallingCap>): FallingCap => ({
  x: 100,
  y: 200,
  speed: 0,
  turn: 0,
  spin: 0,
  kind: 'cap',
  color: 'amber',
  isFree: false,
  ...facts,
})

function paint(facts: Partial<Round>, showsRecord = true) {
  const canvas = stubPen()
  const round = { ...startRound(boardOf(390, 844)), ...facts }
  paintRound(canvas.pen, round, { paints: PAINTS, words: WORDS, showsRecord })
  return canvas
}

const turnOf = (facts: Partial<Round>) =>
  paint(facts).strokes.flatMap(({ name, values }) =>
    name === 'arc' ? [Number(values[4]) - Number(values[3])] : [],
  )

const placeOf = (x: number) =>
  paint({ scores: [{ x, y: 1, age: 0.2, gain: 'record' }] }).strokes.find(
    ({ name }) => name === 'fillText',
  )?.values[1]

describe('the picture of a round', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('wipes the last picture, then shows the pile', () => {
    const { strokes, fillsWith } = paint({})
    expect(strokes[0]).toMatchObject({ name: 'clearRect', values: [0, 0, 390, 844, ''] })
    expect(fillsWith('dark')).toHaveLength(1)
  })

  it('shows the falling caps and the ones thrown in the air in their color', () => {
    const { fillsWith } = paint({
      falling: [falling({ color: 'amber' })],
      loose: [{ x: 1, y: 1, speedX: 0, speedY: 0, turn: 0, spin: 0, color: 'brown' }],
    })
    expect(fillsWith('amber')).toHaveLength(1)
    expect(fillsWith('brown')).toHaveLength(1)
  })

  it('leaves out the caps of a high pile that are under the screen', () => {
    const cap = { x: 195, slip: 0, squash: 0, color: 'blonde' } as const
    const { fillsWith } = paint({ pile: Array.from({ length: 200 }, () => cap), sink: 2000 })
    expect(fillsWith('blonde').length).toBeGreaterThan(10)
    expect(fillsWith('blonde').length).toBeLessThan(100)
  })

  it('marks a red cap with a cross, not only with its color', () => {
    const crossed = ({ strokes }: ReturnType<typeof paint>) =>
      strokes.filter(({ name }) => name === 'lineTo')
    expect(crossed(paint({ falling: [falling({ kind: 'trap', color: 'trap' })] }))).toHaveLength(2)
    expect(crossed(paint({ falling: [falling({})] }))).toHaveLength(0)
  })

  it.each(['magnet', 'slow'] as const)('draws what a gift holds: %s', (kind) => {
    const { strokes } = paint({ pile: [], falling: [falling({ kind, color: 'dark' })] })
    expect(strokes.some(({ name }) => name === 'stroke')).toBe(true)
  })

  it('draws a red heart on the gift of a life', () => {
    const { fillsWith } = paint({ falling: [falling({ kind: 'heart', color: 'dark' })] })
    expect(fillsWith('trap')).toHaveLength(1)
  })

  it('shows how long a surprise still lasts', () => {
    expect(turnOf({})).toEqual([])
    expect(turnOf({ magnet: 6, slow: 3 })).toEqual([Math.PI * 2, Math.PI])
  })

  it('draws no block of shadow beside the pile', () => {
    const { strokes } = paint({})
    expect(strokes.filter(({ name }) => name === 'fillRect')).toEqual([])
  })

  it('fills the gaps between two caps of the pile with the color of the lower one', () => {
    const cap = { x: 195, slip: 0, squash: 0 }
    const { strokes } = paint({
      pile: [
        { ...cap, color: 'amber' },
        { ...cap, color: 'brown' },
      ],
    })
    const filled = strokes.filter(({ name }) => name === 'fillRect')
    expect(filled.map(({ values }) => values.at(-1))).toEqual(['amber'])
  })

  it('writes what a golden cap gives', () => {
    const { writtenTexts } = paint({ falling: [falling({ kind: 'bonus', color: 'dark' })] })
    expect(writtenTexts()).toEqual(['+3'])
  })

  it.each([
    { gain: 3, text: '+3' },
    { gain: -5, text: '-5' },
    { gain: 0, text: 'Ouf' },
    { gain: 'record' as const, text: 'Record !' },
    { gain: 'magnet' as const, text: 'Aimant !' },
    { gain: 'shower' as const, text: 'Averse !' },
  ])('writes $text above the pile for $gain', ({ gain, text }) => {
    const { writtenTexts } = paint({ scores: [{ x: 1, y: 1, age: 0.2, gain }] })
    expect(writtenTexts()).toEqual([text])
  })

  it('keeps a word whole on the board when the pile is at the edge', () => {
    expect(placeOf(5)).toBeGreaterThan(60)
    expect(placeOf(385)).toBeLessThan(330)
    expect(placeOf(195)).toBe(195)
  })

  it('draws a line at the height of the record, with its name', () => {
    const { writtenTexts, strokes } = paint({ record: 12 })
    expect(writtenTexts()).toEqual(['Record 12'])
    expect(strokes.filter(({ name }) => name === 'setLineDash')).toHaveLength(1)
  })

  it('writes the record and the time left in the color of a text on the beer', () => {
    const { strokes } = paint({ record: 12, magnet: 3 })
    const colorsOf = (drawn: string) =>
      strokes.filter(({ name }) => name === drawn).map(({ values }) => values.at(-1))
    expect(colorsOf('fillText')).toEqual(['text'])
    expect(colorsOf('stroke')).toContain('text')
  })

  it('keeps the line away until the round starts, where the record is already written', () => {
    expect(paint({ record: 12 }, false).writtenTexts()).toEqual([])
  })

  it('draws no line without a record, nor for one out of sight', () => {
    expect(paint({ record: 1 }).writtenTexts()).toEqual([])
    expect(paint({ record: 500 }).writtenTexts()).toEqual([])
    expect(paint({ record: 12, sink: 2000 }).writtenTexts()).toEqual([])
  })

  it('shakes only for an instant after a mistake', () => {
    const slides = ({ strokes }: ReturnType<typeof paint>) =>
      strokes.find(({ name }) => name === 'translate')?.values[0]
    expect(slides(paint({ shake: 0 }))).toBe(0)
    expect(slides(paint({ shake: 0.9 }))).not.toBe(0)
  })
})
