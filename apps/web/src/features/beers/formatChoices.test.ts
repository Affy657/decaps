import { describe, expect, it } from 'vitest'
import { BEER_FORMATS, CONTAINER_KINDS, containerOf, volumeOf } from '@/shared/domain/format'
import { formatsOf, usualVolumesOf, volumesOf } from './formatChoices'

describe('formatChoices', () => {
  it.each(CONTAINER_KINDS)('leads to every format of the container %s', (container) => {
    const reached = volumesOf(container).flatMap((volume) => formatsOf(container, volume))
    const expected = BEER_FORMATS.filter((format) => containerOf(format) === container)
    expect(reached).toHaveLength(expected.length)
    expect(new Set(reached)).toEqual(new Set(expected))
  })

  it.each(CONTAINER_KINDS)('gives each volume of the container %s once, in order', (container) => {
    const volumes = volumesOf(container)
    expect(volumes).toEqual([...new Set(volumes)].toSorted((one, other) => one - other))
  })

  it.each(['bottle', 'can'] as const)(
    'starts the container %s with seven usual volumes, for two rows with the way to the others',
    (container) => {
      expect(usualVolumesOf(container)).toHaveLength(7)
      expect(volumesOf(container)).toEqual(expect.arrayContaining([...usualVolumesOf(container)]))
    },
  )

  it('shows the few volumes of kegs at once', () => {
    expect(usualVolumesOf('keg')).toEqual(volumesOf('keg'))
  })

  it('puts the ordinary shape of a volume first', () => {
    expect(formatsOf('can', 33)).toEqual(['can33', 'slimCan33'])
    expect(formatsOf('bottle', 33)).toEqual([
      'bottle33',
      'stubbyBottle33',
      'swingTopBottle33',
      'aluminumBottle33',
    ])
  })

  it('never offers more than four shapes for one volume', () => {
    const counts = BEER_FORMATS.map(
      (format) => formatsOf(containerOf(format), volumeOf(format)).length,
    )
    expect(Math.max(...counts)).toBe(4)
  })
})
