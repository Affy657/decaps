import { containerOf, type BeerFormat, type ContainerKind } from '@/shared/domain/format'
import type { LightProblem } from '@/shared/domain/photoProblem'
import type { Box } from './framing'

export type AimedContainer = Exclude<ContainerKind, 'keg'>

export const aimedContainerOf = (format: BeerFormat): AimedContainer =>
  containerOf(format) === 'bottle' ? 'bottle' : 'can'

export type Sharpness = { readonly detail: number; readonly drawing: number }
export type Pixels = Pick<ImageData, 'data' | 'width' | 'height'>

const DARKEST_AROUND_GLASS = 60
const COLD_GAP = 40
const COLD_SHADES = { darkest: 50, brightest: 230 }
const TINTED_SHARE = 0.5
const SOFTEST = 0.365
const FAINTEST_DETAIL = 2
const FINE_BLUR = 1
const COARSE_BLUR = 4
const LABEL_MARGIN = 0.2
const JUDGED_HEIGHT = 480

type Color = readonly [red: number, green: number, blue: number]

const colorAt = ({ data }: Pixels, place: number): Color => [
  data[4 * place] ?? 0,
  data[4 * place + 1] ?? 0,
  data[4 * place + 2] ?? 0,
]

const luminance = ([red, green, blue]: Color) => 0.299 * red + 0.587 * green + 0.114 * blue

function isCold([red, green, blue]: Color): boolean {
  const { darkest, brightest } = COLD_SHADES
  return blue - red > COLD_GAP && blue > darkest && Math.max(green, blue) < brightest
}

const holds = ({ left, top, width, height }: Box, x: number, y: number) =>
  x >= left && x < left + width && y >= top && y < top + height

function colorsAround(scene: Pixels, beer: Box): Color[] {
  return Array.from({ length: scene.width * scene.height }, (_, place) => place)
    .filter((place) => !holds(beer, place % scene.width, Math.floor(place / scene.width)))
    .map((place) => colorAt(scene, place))
}

function median(values: readonly number[]): number {
  return values.toSorted((one, other) => one - other)[Math.floor(values.length / 2)] ?? 0
}

export function lightProblemOf(
  scene: Pixels,
  beer: Box,
  container: AimedContainer,
): LightProblem | null {
  const around = colorsAround(scene, beer)
  if (around.filter(isCold).length > around.length * TINTED_SHARE) return 'tinted'
  const isLost = container === 'bottle' && median(around.map(luminance)) < DARKEST_AROUND_GLASS
  return isLost ? 'dark' : null
}

function averageShade(beer: Pixels, { left, top, width, height }: Box): number {
  let sum = 0
  for (let y = top; y < top + height; y += 1) {
    for (let x = left; x < left + width; x += 1) sum += luminance(colorAt(beer, y * beer.width + x))
  }
  return sum / (width * height)
}

type Shades = { readonly values: Float32Array; readonly width: number; readonly height: number }

function shadesOfLabel(beer: Pixels): Shades {
  const scale = Math.max(1, beer.height / JUDGED_HEIGHT)
  const left = beer.width * LABEL_MARGIN
  const top = beer.height * LABEL_MARGIN
  const width = Math.floor((beer.width - 2 * left) / scale)
  const height = Math.floor((beer.height - 2 * top) / scale)
  const values = Float32Array.from({ length: width * height }, (_, place) => {
    const x = Math.floor(left + (place % width) * scale)
    const y = Math.floor(top + Math.floor(place / width) * scale)
    return averageShade(beer, {
      left: x,
      top: y,
      width: Math.round(scale),
      height: Math.round(scale),
    })
  })
  return { values, width, height }
}

function bell(spread: number): readonly number[] {
  const reach = Math.ceil(3 * spread)
  const weights = Array.from({ length: 2 * reach + 1 }, (_, place) =>
    Math.exp(-((place - reach) ** 2) / (2 * spread ** 2)),
  )
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  return weights.map((weight) => weight / total)
}

function blurAndTurn({ values, width, height }: Shades, weights: readonly number[]): Shades {
  const reach = (weights.length - 1) / 2
  const turned = Float32Array.from({ length: values.length }, (_, place) => {
    const y = place % height
    const x = Math.floor(place / height)
    return weights.reduce((sum, weight, step) => {
      const near = Math.min(width - 1, Math.max(0, x + step - reach))
      return sum + weight * (values[y * width + near] ?? 0)
    }, 0)
  })
  return { values: turned, width: height, height: width }
}

function blur(shades: Shades, spread: number): Float32Array {
  const weights = bell(spread)
  return blurAndTurn(blurAndTurn(shades, weights), weights).values
}

function spreadBetween(ones: Float32Array, others: Float32Array): number {
  const gaps = ones.map((one, place) => one - (others[place] ?? 0))
  const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
  return Math.sqrt(gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / gaps.length)
}

export function sharpnessOf(beer: Pixels): Sharpness {
  const shades = shadesOfLabel(beer)
  const softened = blur(shades, FINE_BLUR)
  return {
    detail: spreadBetween(shades.values, softened),
    drawing: spreadBetween(softened, blur(shades, COARSE_BLUR)),
  }
}

export const isBlurry = ({ detail, drawing }: Sharpness): boolean =>
  detail < Math.max(FAINTEST_DETAIL, SOFTEST * drawing)
