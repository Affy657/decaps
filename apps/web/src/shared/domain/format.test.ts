import { describe, expect, it } from 'vitest'
import { BEER_FORMATS, containerOf, sizeOf, volumeOf } from './format'

describe('the beer formats', () => {
  it('are the 19 of the plan', () => {
    expect(BEER_FORMATS).toHaveLength(19)
  })

  it.each([
    ['slimCan25', 'can', 25],
    ['bottle37', 'bottle', 37.5],
    ['can56', 'can', 56.8],
    ['magnum150', 'bottle', 150],
    ['keg600', 'keg', 600],
  ] as const)('describes %s', (format, container, centiliters) => {
    expect(containerOf(format)).toBe(container)
    expect(volumeOf(format)).toBe(centiliters)
  })

  it.each([
    ['stubbyBottle33', 'cl33'],
    ['can100', 'cl100'],
    ['jeroboam300', 'moreThanOneLiter'],
  ] as const)('puts %s in the size %s', (format, size) => {
    expect(sizeOf(format)).toBe(size)
  })
})
