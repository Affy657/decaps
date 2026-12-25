import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { BEER_FORMATS, type BeerFormat } from '../../domain/format'
import { FormatIcon } from './FormatIcon'

const TALLEST_ICON = 69

function iconOf(format: BeerFormat): SVGSVGElement {
  const icon = render(<FormatIcon format={format} />).container.querySelector('svg')
  if (icon === null) throw new Error(`The format ${format} has no icon.`)
  return icon
}

const heightOf = (format: BeerFormat) => Number(iconOf(format).getAttribute('height'))

describe('FormatIcon', () => {
  it('draws every format differently', () => {
    const drawings = BEER_FORMATS.map((format) => iconOf(format).outerHTML)
    expect(new Set(drawings).size).toBe(BEER_FORMATS.length)
  })

  it.each([
    ['cans', ['can13', 'can33', 'can44', 'can50', 'can56', 'can75', 'can100']],
    ['bottles', ['bottle20', 'bottle25', 'bottle33', 'bottle37', 'bottle50']],
    ['kegs', ['keg200', 'keg400', 'keg500']],
  ] satisfies [string, BeerFormat[]][])('draws larger %s taller', (_, formats) => {
    const heights = formats.map(heightOf)
    expect(heights).toEqual(heights.toSorted((one, other) => one - other))
    expect(new Set(heights).size).toBe(formats.length)
  })

  it.each(BEER_FORMATS)('keeps %s inside the height of a tile, without distorting it', (format) => {
    const icon = iconOf(format)
    const [, , drawnWidth, drawnHeight] = (icon.getAttribute('viewBox') ?? '')
      .split(' ')
      .map(Number)
    const width = Number(icon.getAttribute('width'))
    const height = Number(icon.getAttribute('height'))
    expect(height).toBeLessThanOrEqual(TALLEST_ICON)
    expect(width / height).toBeCloseTo(Number(drawnWidth) / Number(drawnHeight), 2)
  })

  it('leaves the name to the text beside it, without any accessibility violation', async () => {
    const { container } = render(<FormatIcon format="bottle33" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })
})
