import type { Bottle, Can, Keg } from '@/shared/components/FormatIcon/formatShapes'

type ClosureShape = {
  readonly solid: string
  readonly wire: string
  readonly grooves: string
}

type Block = {
  readonly half: number
  readonly top: number
  readonly height: number
  readonly round: number
}

type Neck = { readonly center: number; readonly half: number }

const CROWN_TOP = -1.5
const CROWN_SKIRT = 5
const CROWN_SLOPE = 0.5
const CROWN_FLARE = 2.5
const CROWN_ROUND = 1.5
const TOOTH_WIDTH = 3
const TOOTH_DEPTH = 3
const SCREW_OVERHANG = 1.8
const SCREW_CAP = { top: -1.8, height: 6.9, round: 1 }
const SCREW_RING = { top: 6.2, height: 1.8, round: 0.6 }
const GROOVE_SPACE = 2.4
const STOPPER_FOOT = 5.2
const STOPPER_SIDE = 4.7
const STOPPER_DOME = 3.7
const WIRE_START = 0
const WIRE_BULGE = 4
const WIRE_COLLAR = 12.5
const TAP_FLANGE = { half: 7.5, top: -2, height: 4, round: 1 }
const TAP_STEM = { half: 3.5, top: -5, height: 4, round: 1 }

function block(center: number, { half, top, height, round }: Block): string {
  const across = 2 * (half - round)
  const down = height - 2 * round
  const corner = (x: number, y: number) => `a${round} ${round} 0 0 1 ${x * round} ${y * round}`
  return `M${center - half + round} ${top}h${across}${corner(1, 1)}v${down}${corner(-1, 1)}h${-across}${corner(-1, -1)}v${-down}${corner(1, -1)}z`
}

function crown({ center, half }: Neck): string {
  const top = half + CROWN_SLOPE
  const skirt = half + CROWN_FLARE
  const teeth = Math.round((2 * skirt) / TOOTH_WIDTH)
  const tooth = (2 * skirt) / teeth
  return [
    `M${center - skirt} ${CROWN_SKIRT}L${center - top} ${CROWN_TOP + CROWN_ROUND}`,
    `Q${center - top} ${CROWN_TOP} ${center - top + CROWN_ROUND} ${CROWN_TOP}`,
    `H${center + top - CROWN_ROUND}`,
    `Q${center + top} ${CROWN_TOP} ${center + top} ${CROWN_TOP + CROWN_ROUND}`,
    `L${center + skirt} ${CROWN_SKIRT}`,
    `q${-tooth / 2} ${TOOTH_DEPTH} ${-tooth} 0`.repeat(teeth),
    'z',
  ].join('')
}

function screwCap({ center, half: neck }: Neck): ClosureShape {
  const half = neck + SCREW_OVERHANG
  const count = Math.floor((2 * half) / GROOVE_SPACE) - 1
  const grooves = Array.from({ length: count }, (_, rank) => {
    const x = center + (rank - (count - 1) / 2) * GROOVE_SPACE
    return `M${x} ${SCREW_CAP.top + 2}v${SCREW_CAP.height - 3}`
  })
  return {
    solid: [SCREW_CAP, SCREW_RING].map((part) => block(center, { half, ...part })).join(''),
    wire: '',
    grooves: grooves.join(''),
  }
}

function swingTop({ center, half }: Neck): ClosureShape {
  const [left, right] = [center - half, center + half]
  return {
    solid: `M${left} ${STOPPER_FOOT}v${-STOPPER_SIDE}q0 ${-STOPPER_DOME} ${half} ${-STOPPER_DOME}t${half} ${STOPPER_DOME}v${STOPPER_SIDE}z`,
    wire: [
      `M${left} ${WIRE_START}`,
      `C${left - WIRE_BULGE} ${WIRE_START} ${left - WIRE_BULGE} ${WIRE_COLLAR / 2} ${left} ${WIRE_COLLAR}`,
      `H${right}`,
      `C${right + WIRE_BULGE} ${WIRE_COLLAR / 2} ${right + WIRE_BULGE} ${WIRE_START} ${right} ${WIRE_START}`,
    ].join(''),
    grooves: '',
  }
}

function kegTap(center: number): string {
  return [TAP_STEM, TAP_FLANGE].map((part) => block(center, part)).join('')
}

export function closureShape(shape: Can | Bottle | Keg): ClosureShape {
  const center = shape.width / 2
  if (shape.kind === 'can') return { solid: '', wire: '', grooves: '' }
  if (shape.kind === 'keg') return { solid: kegTap(center), wire: '', grooves: '' }
  const neck = { center, half: center - shape.width * shape.neckInset }
  if (shape.closure === 'swingTop') return swingTop(neck)
  if (shape.closure === 'screw') return screwCap(neck)
  return { solid: crown(neck), wire: '', grooves: '' }
}
