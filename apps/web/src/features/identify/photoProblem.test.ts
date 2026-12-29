import { describe, expect, it } from 'vitest'
import { isBlurry, lightProblemOf, sharpnessOf } from './photoProblem'

type Color = readonly [number, number, number]

const NIGHT: Color = [40, 32, 26]
const LAMP: Color = [150, 120, 90]
const PARTY: Color = [60, 30, 170]
const SKY: Color = [135, 206, 235]
const LABEL: Color = [250, 250, 250]

const SCENE = { width: 30, height: 40 }
const BEER = { left: 10, top: 5, width: 10, height: 30 }

function paint(
  { width, height }: { readonly width: number; readonly height: number },
  colorAt: (x: number, y: number) => Color,
) {
  const colors = Array.from({ length: width * height }, (_, place) =>
    colorAt(place % width, Math.floor(place / width)),
  )
  return {
    width,
    height,
    data: new Uint8ClampedArray(colors.flatMap(([red, green, blue]) => [red, green, blue, 255])),
  }
}

const isBeer = (x: number, y: number) =>
  x >= BEER.left && x < BEER.left + BEER.width && y >= BEER.top && y < BEER.top + BEER.height

const beerIn = (around: Color, beer = LABEL) =>
  paint(SCENE, (x, y) => (isBeer(x, y) ? beer : around))

describe('lightProblemOf', () => {
  it('says that a bottle is lost in the dark, whatever its label', () => {
    expect(lightProblemOf(beerIn(NIGHT), BEER, 'bottle')).toBe('dark')
  })

  it('leaves a can alone in the dark, because it stands out', () => {
    expect(lightProblemOf(beerIn(NIGHT), BEER, 'can')).toBeNull()
  })

  it('accepts the light of a lamp', () => {
    expect(lightProblemOf(beerIn(LAMP), BEER, 'bottle')).toBeNull()
  })

  it('says that a party light changes the colors', () => {
    expect(lightProblemOf(beerIn(PARTY), BEER, 'can')).toBe('tinted')
  })

  it('does not take the sky nor a blue can for a party light', () => {
    expect(lightProblemOf(beerIn(SKY), BEER, 'can')).toBeNull()
    expect(lightProblemOf(beerIn(LAMP, PARTY), BEER, 'can')).toBeNull()
  })
})

const stripes = (width: number) =>
  paint({ width: 60, height: 60 }, (x) => (x % (2 * width) < width ? LABEL : NIGHT))

const faded = paint({ width: 60, height: 60 }, (x) => {
  const shade = 128 + 100 * Math.sin(x / 5)
  return [shade, shade, shade]
})

describe('sharpnessOf', () => {
  it('tells a clean edge from a faded one', () => {
    expect(isBlurry(sharpnessOf(stripes(6)))).toBe(false)
    expect(isBlurry(sharpnessOf(faded))).toBe(true)
  })

  it.each([0, 1])('calls a drawing that melted away blurry, with a noise of %i', (noise) => {
    const melted = paint({ width: 60, height: 60 }, (x, y) => {
      const shade = 128 + 4 * Math.sin(x / 10) + noise * ((x + y) % 2 === 0 ? 1 : -1)
      return [shade, shade, shade]
    })
    expect(isBlurry(sharpnessOf(melted))).toBe(true)
  })

  it('finds less detail in a softer picture of the same beer', () => {
    expect(sharpnessOf(faded).detail).toBeLessThan(sharpnessOf(stripes(6)).detail)
  })
})
