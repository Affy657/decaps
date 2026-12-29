import { describe, expect, it } from 'vitest'
import { picturedExtra } from './collectedExtra'
import { ownedExtra } from './testExtras'

const { extra } = ownedExtra('Turbo Mouette')

describe('picturedExtra', () => {
  it('shows the photo that the member took, for its format', () => {
    const { ownPhotos } = picturedExtra({ ...extra, ownPhoto: '/own.webp' })
    expect(ownPhotos).toEqual([{ format: 'slimCan25', address: '/own.webp' }])
  })

  it('has no photo of its own when the member took none', () => {
    expect(picturedExtra(extra).ownPhotos).toEqual([])
  })
})
