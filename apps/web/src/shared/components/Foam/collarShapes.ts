export type Bubble = { readonly x: number; readonly y: number; readonly radius: number }

type Row = {
  readonly top: number
  readonly radius: number
  readonly gap: number
  readonly rise: number
}

const WIDTH = 390
const MIDDLE = WIDTH / 2

function sequenceFrom(seed: number) {
  let state = seed
  return () => {
    state = (state * 16_807) % 2_147_483_647
    return state / 2_147_483_647
  }
}

const nextOfPuffs = sequenceFrom(7)

function rowOf({ top, radius, gap, rise }: Row): readonly Bubble[] {
  const puffs: Bubble[] = []
  let x = nextOfPuffs() * 12 - 10
  while (x < WIDTH + 15) {
    const lift = Math.cos(((x - MIDDLE) / 230) * (Math.PI / 2)) * rise
    const y = top - lift + (nextOfPuffs() - 0.5) * 9
    puffs.push({ x, y, radius: radius * (0.62 + nextOfPuffs() * 0.62) })
    x += gap * (0.72 + nextOfPuffs() * 0.55)
  }
  return puffs
}

export const BACK_ROW = rowOf({ top: 96, radius: 30, gap: 34, rise: 62 })
export const MIDDLE_ROW = rowOf({ top: 122, radius: 28, gap: 31, rise: 50 })
export const FRONT_ROWS = [
  ...rowOf({ top: 156, radius: 30, gap: 33, rise: 34 }),
  ...rowOf({ top: 188, radius: 26, gap: 29, rise: 16 }),
]

export const COLLAR_BODY = 'M-10 212V120Q195 40 400 120V212Z'

const EDGE = 211
const CORNER = 7
const DRIPS = [
  { x: -4, width: 13, length: 30 },
  { x: 34, width: 8, length: 13 },
  { x: 70, width: 11, length: 21 },
  { x: 106, width: 7, length: 9 },
  { x: 300, width: 8, length: 11 },
  { x: 333, width: 11, length: 20 },
  { x: 366, width: 8, length: 12 },
  { x: 394, width: 13, length: 32 },
]

export const COLLAR_DRIPS = [
  `M-20 170V${EDGE}`,
  ...DRIPS.map(({ x, width, length }) => {
    const [left, right, tip] = [x - width, x + width, EDGE + length - width / 2]
    return [
      `H${left - CORNER}Q${left} ${EDGE} ${left} ${EDGE + CORNER}V${tip}`,
      `A${width} ${width} 0 0 0 ${right} ${tip}`,
      `V${EDGE + CORNER}Q${right} ${EDGE} ${right + CORNER} ${EDGE}`,
    ].join('')
  }),
  'H410V170Z',
].join('')

const nextOfBeads = sequenceFrom(29)

export const BEADS: readonly Bubble[] = Array.from({ length: 46 }, () => ({
  x: nextOfBeads() * WIDTH,
  y: 122 + nextOfBeads() * 92,
  radius: 1.6 + nextOfBeads() ** 2 * 6.5,
})).filter((bead, index, all) =>
  all
    .slice(0, index)
    .every(
      (other) => Math.hypot(bead.x - other.x, bead.y - other.y) > bead.radius + other.radius + 5,
    ),
)
