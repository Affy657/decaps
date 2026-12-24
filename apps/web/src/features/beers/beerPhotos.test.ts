import { describe, expect, it } from 'vitest'
import { photoOf } from './beerPhotos'

describe('photoOf', () => {
  it('finds the photo of the exact format', () => {
    expect(photoOf('La Factice Blonde', 'can50')).toContain('blonde-can50')
    expect(photoOf('La Factice Blonde', 'bottle75')).toContain('blonde-bottle75')
  })

  it('finds a name written with an accent', () => {
    expect(photoOf('La Factice Ambrée', 'bottle33')).toContain('ambree-bottle33')
  })

  it('has nothing for a beer without a photo', () => {
    expect(photoOf('Sans Photo', 'can33')).toBeUndefined()
  })
})
