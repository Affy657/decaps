import { describe, expect, it } from 'vitest'
import { photoOf } from './beerPhotos'

describe('photoOf', () => {
  it('finds the photo of the exact format', () => {
    expect(photoOf({ name: 'La Factice Blonde', container: 'can50' })).toContain('blonde-can50')
    expect(photoOf({ name: 'La Factice Blonde', container: 'bottle75' })).toContain(
      'blonde-bottle75',
    )
  })

  it('finds a name written with an accent', () => {
    expect(photoOf({ name: 'La Factice Ambrée', container: 'bottle33' })).toContain(
      'ambree-bottle33',
    )
  })

  it('has nothing for a beer without a photo', () => {
    expect(photoOf({ name: 'Sans Photo', container: 'can33' })).toBeUndefined()
  })
})
