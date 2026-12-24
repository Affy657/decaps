import type { BeerFormat } from '../../domain/format'

type Size = { readonly width: number; readonly height: number }
export type Can = Size & { readonly kind: 'can' }
export type Bottle = Size & {
  readonly kind: 'bottle'
  readonly neckInset: number
  readonly shoulderTop: number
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

const can = (width: number, height: number): Can => ({ kind: 'can', width, height })

const bottle = (
  width: number,
  height: number,
  { neckInset = 0.32, shoulderTop = 0.36 } = {},
): Bottle => ({ kind: 'bottle', width, height, neckInset, shoulderTop })

const keg = (width: number, height: number, hoops: Keg['hoops']): Keg => ({
  kind: 'keg',
  width,
  height,
  hoops,
})

export const FORMAT_SHAPES: Readonly<Record<BeerFormat, Can | Bottle | Keg>> = {
  slimCan25: can(15, 38),
  slimCan33: can(16, 44),
  can33: can(21, 37),
  can44: can(21, 45),
  can50: can(21, 50),
  can56: can(22, 54),
  can100: can(28, 60),
  bottle25: bottle(18, 48, { neckInset: 0.29, shoulderTop: 0.3 }),
  bottle33: bottle(18, 56),
  stubbyBottle33: bottle(22, 48, { neckInset: 0.3, shoulderTop: 0.24 }),
  bottle37: bottle(20, 57),
  bottle50: bottle(22, 60),
  bottle65: bottle(23, 64),
  bottle75: bottle(24, 68, { neckInset: 0.31, shoulderTop: 0.34 }),
  bottle100: bottle(27, 70),
  magnum150: bottle(27, 72),
  jeroboam300: bottle(32, 78),
  keg500: keg(44, 60, [14, 46]),
  keg600: keg(44, 68, [16, 52]),
}

export function canOutline({ width, height }: Can): string {
  const top = `M${CAN_CORNER_WIDTH} 0h${width - 2 * CAN_CORNER_WIDTH}`
  const right = `l${CAN_CORNER_WIDTH} ${CAN_CORNER_HEIGHT}v${height - 2 * CAN_CORNER_HEIGHT}`
  const bottom = `l-${CAN_CORNER_WIDTH} ${CAN_CORNER_HEIGHT}H${CAN_CORNER_WIDTH}`
  return `${top}${right}${bottom}l-${CAN_CORNER_WIDTH} -${CAN_CORNER_HEIGHT}V${CAN_CORNER_HEIGHT}z`
}

export function canLines({ width, height }: Can): string {
  return CAN_LINES.map((line) => `M0 ${Math.round(height * line)}h${width}`).join('')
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
