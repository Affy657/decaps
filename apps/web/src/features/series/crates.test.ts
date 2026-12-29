import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import type { BeerFormat } from '@/shared/domain/format'
import { formatCrates } from './crates'

const beerIn = (id: string, formats: readonly BeerFormat[], knownFormats: BeerFormat[]) =>
  toCollectedBeer(
    ownedBeer({
      id,
      name: id,
      knownFormats,
      formats: formats.map((format) => ({
        format,
        volumeCentiliters: null,
        addedAt: '2026-12-01T20:00:00Z',
        correctableCode: null,
      })),
    }),
  )

describe('formatCrates', () => {
  it('stands each owned format at its place, and leaves the others to find', () => {
    const beer = beerIn('trio', ['can50', 'bottle33'], ['bottle33', 'can50', 'bottle75'])
    const [crate] = formatCrates([beer])
    expect(crate).toMatchObject({ title: 'trio', found: 2, isComplete: false })
    expect(
      crate?.places.map(({ beer: { format }, owned }) => [
        format,
        owned?.formats.map((one) => one.format),
      ]),
    ).toEqual([
      ['bottle33', ['bottle33']],
      ['can50', ['can50']],
      ['bottle75', undefined],
    ])
  })

  it('leaves out a beer known in a single format', () => {
    expect(formatCrates([beerIn('single', ['can50'], ['can50'])])).toEqual([])
  })
})
