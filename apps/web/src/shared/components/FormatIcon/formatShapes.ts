import type { BeerFormat } from '../../domain/format'

type Size = { readonly width: number; readonly height: number }
export type Can = Size & { readonly kind: 'can' }
export type Bottle = Size & {
  readonly kind: 'bottle'
  readonly neckInset: number
  readonly shoulderTop: number
  readonly closure: 'crown' | 'swingTop' | 'screw'
  readonly hasLabel: boolean
  readonly rings: readonly number[]
  readonly hasHandle: boolean
}
export type Keg = Size & { readonly kind: 'keg'; readonly hoops: readonly [number, number] }

const CAN_CORNER_WIDTH = 3
const CAN_CORNER_HEIGHT = 4
const CAN_LINES = [0.3, 0.74]
const CAPSULE_HEIGHT = 5
const SHOULDER_HEIGHT = 0.22
const SHOULDER_BEND_ABOVE = 0.13
const SHOULDER_BEND_BELOW = 0.104
const BASE_RADIUS = 4
const WIRE_OVERHANG = 2
const WIRE_END = 11
const HANDLE_TOP = 7
const HANDLE_CORNER = 5
const HANDLE_INSET = 1.5
const HANDLE_END = 0.36
const KEG_RADIUS = 9

const can = (width: number, height: number): Can => ({ kind: 'can', width, height })

const bottle = (width: number, height: number, look: Partial<Bottle> = {}): Bottle => ({
  neckInset: 0.32,
  shoulderTop: 0.36,
  closure: 'crown',
  hasLabel: true,
  rings: [],
  hasHandle: false,
  ...look,
  kind: 'bottle',
  width,
  height,
})

const shortBottle = (width: number, height: number) =>
  bottle(width, height, { neckInset: 0.3, shoulderTop: 0.24 })

const swingTopBottle = (width: number, height: number) =>
  bottle(width, height, { closure: 'swingTop' })

const aluminumBottle = (width: number, height: number) =>
  bottle(width, height, { hasLabel: false, rings: [0.6, 0.86] })

const plasticBottle = (width: number, height: number) =>
  bottle(width, height, { neckInset: 0.3, shoulderTop: 0.16, closure: 'screw', rings: [0.9] })

const keg = (width: number, height: number, hoops: Keg['hoops']): Keg => ({
  kind: 'keg',
  width,
  height,
  hoops,
})

export const FORMAT_SHAPES: Readonly<Record<BeerFormat, Can | Bottle | Keg>> = {
  can13: can(15, 24),
  can15: can(16, 26),
  slimCan20: can(14, 32),
  can23: can(18, 30),
  slimCan25: can(15, 38),
  can25: can(20, 32),
  slimCan26: can(15, 40),
  can32: can(20, 36),
  slimCan33: can(16, 44),
  can33: can(21, 37),
  slimCan35: can(16, 47),
  can35: can(21, 39),
  can37: can(21, 41),
  can44: can(21, 45),
  can45: can(21, 46),
  can47: can(21, 48),
  can50: can(21, 50),
  can56: can(22, 54),
  can71: can(25, 55),
  can75: can(25, 57),
  can90: can(27, 58),
  can94: can(27, 59),
  can100: can(28, 60),
  bottle18: bottle(16, 42),
  bottle20: bottle(17, 43),
  bottle21: bottle(16, 46),
  bottle25: bottle(18, 48, { neckInset: 0.29, shoulderTop: 0.3 }),
  stubbyBottle25: shortBottle(20, 42),
  bottle27: bottle(18, 50),
  bottle28: bottle(18, 51, { neckInset: 0.29, shoulderTop: 0.3 }),
  bottle30: bottle(18, 53, { neckInset: 0.3, shoulderTop: 0.32 }),
  bottle33: bottle(18, 56),
  stubbyBottle33: shortBottle(22, 48),
  swingTopBottle33: swingTopBottle(18, 55),
  aluminumBottle33: aluminumBottle(18, 55),
  bottle34: bottle(19, 56),
  bottle35: bottle(19, 56.5),
  stubbyBottle35: shortBottle(23, 49),
  aluminumBottle35: aluminumBottle(19, 57),
  bottle37: bottle(20, 57),
  stubbyBottle37: shortBottle(23, 51),
  swingTopBottle45: swingTopBottle(22, 57),
  aluminumBottle47: aluminumBottle(21, 60),
  bottle50: bottle(22, 60),
  stubbyBottle50: shortBottle(25, 54),
  swingTopBottle50: swingTopBottle(22, 60),
  plasticBottle50: plasticBottle(22, 58),
  bottle56: bottle(22, 61),
  bottle60: bottle(23, 62),
  bottle62: bottle(23, 62.5),
  bottle63: bottle(23, 63),
  bottle64: bottle(23, 63.5),
  bottle65: bottle(23, 64),
  swingTopBottle65: swingTopBottle(24, 64),
  bottle66: bottle(24, 64.5),
  bottle75: bottle(24, 68, { neckInset: 0.31, shoulderTop: 0.34 }),
  swingTopBottle75: swingTopBottle(25, 67),
  bottle94: bottle(27, 69, { shoulderTop: 0.3 }),
  bottle100: bottle(27, 70),
  swingTopBottle100: swingTopBottle(27, 70),
  plasticBottle100: plasticBottle(26, 68),
  bottle120: bottle(29, 71, { shoulderTop: 0.3 }),
  magnum150: bottle(27, 72),
  plasticBottle150: plasticBottle(28, 74),
  growler189: bottle(38, 60, {
    neckInset: 0.34,
    shoulderTop: 0.12,
    closure: 'screw',
    hasHandle: true,
  }),
  swingTopBottle200: swingTopBottle(34, 74),
  plasticBottle200: plasticBottle(31, 78),
  jeroboam300: bottle(32, 78),
  rehoboam450: bottle(35, 80),
  methuselah600: bottle(38, 82),
  salmanazar900: bottle(41, 84),
  balthazar1200: bottle(44, 86),
  nebuchadnezzar1500: bottle(47, 88),
  solomon1800: bottle(50, 90),
  keg200: keg(26, 42, [11, 32]),
  keg400: keg(38, 54, [13, 42]),
  keg500: keg(44, 60, [14, 46]),
  keg600: keg(44, 68, [16, 52]),
  keg800: keg(48, 66, [14, 52]),
  keg1000: keg(40, 74, [18, 56]),
  keg1500: keg(44, 76, [20, 56]),
  keg2000: keg(40, 84, [22, 62]),
  keg3000: keg(52, 76, [22, 54]),
  keg5000: keg(58, 82, [24, 58]),
}

export function canOutline({ width, height }: Can): string {
  const top = `M${CAN_CORNER_WIDTH} 0h${width - 2 * CAN_CORNER_WIDTH}`
  const right = `l${CAN_CORNER_WIDTH} ${CAN_CORNER_HEIGHT}v${height - 2 * CAN_CORNER_HEIGHT}`
  const bottom = `l-${CAN_CORNER_WIDTH} ${CAN_CORNER_HEIGHT}H${CAN_CORNER_WIDTH}`
  return `${top}${right}${bottom}l-${CAN_CORNER_WIDTH} -${CAN_CORNER_HEIGHT}V${CAN_CORNER_HEIGHT}z`
}

export function linesAcross(width: number, heights: readonly number[]): string {
  return heights.map((height) => `M0 ${height}h${width}`).join('')
}

export function canLines({ width, height }: Can): string {
  return linesAcross(
    width,
    CAN_LINES.map((line) => Math.round(height * line)),
  )
}

export function bottleOutline({ width, height, neckInset, shoulderTop }: Bottle): string {
  const neck = width * neckInset
  const top = height * shoulderTop
  const shoulder = height * SHOULDER_HEIGHT
  const above = height * SHOULDER_BEND_ABOVE
  const below = height * SHOULDER_BEND_BELOW
  const base = BASE_RADIUS
  return [
    `M${neck} ${CAPSULE_HEIGHT}V${top}`,
    `c0 ${above} ${-neck} ${below} ${-neck} ${shoulder}`,
    `V${height - base}q0 ${base} ${base} ${base}h${width - 2 * base}q${base} 0 ${base} ${-base}`,
    `V${top + shoulder}`,
    `c0 ${below - shoulder} ${-neck} ${above - shoulder} ${-neck} ${-shoulder}`,
    `V${CAPSULE_HEIGHT}z`,
  ].join('')
}

export function swingTopWire({ width, neckInset }: Bottle): string {
  const neck = width * neckInset
  const left = neck - WIRE_OVERHANG
  const right = width - left
  return `M${left} 0V${WIRE_END}H${right}V0`
}

export function handleOutline({ width, height, neckInset }: Bottle): string {
  const neck = width - width * neckInset
  return `M${neck} ${HANDLE_TOP}H${width - HANDLE_INSET - HANDLE_CORNER}q${HANDLE_CORNER} 0 ${HANDLE_CORNER} ${HANDLE_CORNER}V${height * HANDLE_END}`
}

export function kegOutline({ width, height }: Keg): string {
  const round = (x: number, y: number) =>
    `a${KEG_RADIUS} ${KEG_RADIUS} 0 0 1 ${x * KEG_RADIUS} ${y * KEG_RADIUS}`
  const across = width - 2 * KEG_RADIUS
  const down = height - 2 * KEG_RADIUS
  return `M${KEG_RADIUS} 0h${across}${round(1, 1)}v${down}${round(-1, 1)}h${-across}${round(-1, -1)}v${-down}${round(1, -1)}z`
}

export function containerOutline(shape: Can | Bottle | Keg): string {
  if (shape.kind === 'can') return canOutline(shape)
  if (shape.kind === 'bottle') return bottleOutline(shape)
  return kegOutline(shape)
}
