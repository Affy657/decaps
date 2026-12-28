import { describe, expect, it } from 'vitest'
import { BEER_FORMATS, containerOf, sizeOf, volumeOf } from './format'

describe('the beer formats', () => {
  it('are the 84 of the architecture', () => {
    expect(BEER_FORMATS).toHaveLength(84)
  })

  it.each([
    ['can13', 'can', 13.5],
    ['slimCan25', 'can', 25],
    ['bottle37', 'bottle', 37.5],
    ['can56', 'can', 56.8],
    ['swingTopBottle45', 'bottle', 45],
    ['aluminumBottle33', 'bottle', 33],
    ['plasticBottle150', 'bottle', 150],
    ['magnum150', 'bottle', 150],
    ['growler189', 'bottle', 189],
    ['solomon1800', 'bottle', 1800],
    ['keg600', 'keg', 600],
    ['keg5000', 'keg', 5000],
  ] as const)('describes %s', (format, container, centiliters) => {
    expect(containerOf(format)).toBe(container)
    expect(volumeOf(format)).toBe(centiliters)
  })

  it('keep the decimal of the volumes that have one', () => {
    const volumes = BEER_FORMATS.map(volumeOf).filter((volume) => !Number.isInteger(volume))
    expect([...new Set(volumes)].toSorted((one, other) => one - other)).toEqual([
      13.5, 18.9, 23.7, 26.9, 27.5, 28.4, 34.1, 35.5, 37.5, 47.3, 56.8, 63.3, 94.6,
    ])
  })

  it('are named after their volume, without the decimal', () => {
    for (const format of BEER_FORMATS) {
      expect(format).toMatch(new RegExp(String.raw`^[a-zA-Z]+${Math.trunc(volumeOf(format))}$`))
    }
  })

  it.each(['can', 'bottle', 'keg'] as const)('go from the smallest %s to the largest', (kind) => {
    const volumes = BEER_FORMATS.filter((format) => containerOf(format) === kind).map(volumeOf)
    expect(volumes).toEqual(volumes.toSorted((one, other) => one - other))
  })

  it('share a size when they hold as much', () => {
    expect(sizeOf('can33')).toBe(sizeOf('stubbyBottle33'))
    expect(sizeOf('can35')).not.toBe(sizeOf('can37'))
  })
})
