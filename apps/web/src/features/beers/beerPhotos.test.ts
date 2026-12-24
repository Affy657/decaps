import { describe, expect, it } from 'vitest'
import { photoOf } from './beerPhotos'

describe('photoOf', () => {
  it('finds the photo of the exact format', () => {
    expect(photoOf({ name: 'La Factice Blonde', format: 'can50' })).toContain('blonde-can50')
    expect(photoOf({ name: 'La Factice Blonde', format: 'bottle75' })).toContain('blonde-bottle75')
  })

  it('finds a name written with an accent', () => {
    expect(photoOf({ name: 'La Factice Ambrée', format: 'bottle33' })).toContain('ambree-bottle33')
  })

  it('has nothing for a beer without a photo', () => {
    expect(photoOf({ name: 'Sans Photo', format: 'can33' })).toBeUndefined()
  })
})
