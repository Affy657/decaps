import { describe, expect, it } from 'vitest'
import { photoOf } from '@/features/beers/beerPhotos'
import { SAMPLE_COLLECTION } from './sampleCollection'

describe('SAMPLE_COLLECTION', () => {
  it('has a photo for every format', () => {
    const missing = SAMPLE_COLLECTION.beers.flatMap(({ name, formats }) =>
      formats.filter(({ format }) => photoOf({ name, format }) === undefined).map(() => name),
    )
    expect(missing).toEqual([])
  })

  it('gives each beer its own address', () => {
    const ids = SAMPLE_COLLECTION.beers.map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain('la-factice-ambree')
  })
})
