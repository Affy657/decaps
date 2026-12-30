import { afterEach, describe, expect, it, vi } from 'vitest'
import { stubPen } from '@/shared/test/pen'
import { MARKS } from './marks'
import { paintRound, type Paints } from './paintRound'
import { QUEUE_COLORS } from './queue'
import { boardOf, startRound, type FallingCap, type Round } from './round'

const PAINTS: Paints = {
  blonde: 'blonde',
  white: 'white',
  amber: 'amber',
  black: 'black',
  alert: 'alert',
  dark: 'dark',
  outline: 'outline',
  line: 'line',
  text: 'text',
  shadow: 'shadow',
  font: 'Titan One',
}

const WORDS = { beaten: 'Record !', wrong: 'Pas celle-là', record: 'Record 12' }

const falling = (facts: Partial<FallingCap>): FallingCap => ({
  x: 100,
  y: 200,
  speed: 0,
  turn: 0,
  color: 'amber',
  row: 0,
  isWanted: true,
  ...facts,
})

function paint(facts: Partial<Round>, showsRecord = true) {
  const canvas = stubPen()
  const round = { ...startRound(boardOf(390, 844), { random: () => 0 }), ...facts }
  paintRound(canvas.pen, round, { paints: PAINTS, words: WORDS, showsRecord })
  return canvas
}

const placeOf = (x: number) =>
  paint({ scores: [{ x, y: 1, age: 0.2, kind: 'beaten' }] }).strokes.find(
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
      loose: [{ x: 1, y: 1, speedX: 0, speedY: 0, turn: 0, spin: 0, color: 'blonde' }],
    })
    expect(fillsWith('amber')).toHaveLength(1)
    expect(fillsWith('blonde')).toHaveLength(1)
  })

  it('leaves out the caps of a high pile that are under the screen', () => {
    const cap = { x: 195, slip: 0, squash: 0, color: 'blonde' } as const
    const { fillsWith } = paint({ pile: Array.from({ length: 200 }, () => cap), sink: 2000 })
    expect(fillsWith('blonde').length).toBeGreaterThan(10)
    expect(fillsWith('blonde').length).toBeLessThan(100)
  })

  it('gives each color a mark of its own, so that nobody needs the color to tell them apart', () => {
    const marks = QUEUE_COLORS.map((color) => MARKS[color])
    expect(new Set(marks).size).toBe(QUEUE_COLORS.length)
    expect(paint({ pile: [], falling: [falling({})] }).fillsWith('dark')).toHaveLength(1)
    const black = paint({ pile: [], falling: [falling({ color: 'black' })] })
    expect(black.fillsWith('white')).toHaveLength(1)
  })

  it('draws the drops of foam', () => {
    const drop = { x: 1, y: 1, speedX: 0, speedY: 0, size: 3, age: 0.1 }
    expect(paint({ drops: [drop, drop] }).fillsWith('white')).toHaveLength(2)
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
        { ...cap, color: 'black' },
      ],
    })
    const filled = strokes.filter(({ name }) => name === 'fillRect')
    expect(filled.map(({ values }) => values.at(-1))).toEqual(['amber'])
  })

  it.each([
    { kind: 'beaten' as const, text: 'Record !', color: 'dark' },
    { kind: 'wrong' as const, text: 'Pas celle-là', color: 'alert' },
  ])('writes $text above the pile', ({ kind, text, color }) => {
    const { strokes } = paint({ scores: [{ x: 1, y: 1, age: 0.2, kind }] })
    const written = strokes.filter(({ name }) => name === 'fillText')
    expect(written.map(({ values }) => [values[0], values.at(-1)])).toEqual([[text, color]])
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

  it('writes the record in the color of a text on the beer', () => {
    const { strokes } = paint({ record: 12 })
    const colorsOf = (drawn: string) =>
      strokes.filter(({ name }) => name === drawn).map(({ values }) => values.at(-1))
    expect(colorsOf('fillText')).toEqual(['text'])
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
