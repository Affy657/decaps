import { describe, expect, it } from 'vitest'
import { pickLanguage } from './languages'

describe('pickLanguage', () => {
  it.each([
    { phone: ['fr-FR', 'en-US'], expected: 'fr' },
    { phone: ['fr-CA'], expected: 'fr' },
    { phone: ['en-GB', 'fr-FR'], expected: 'en' },
    { phone: ['EN'], expected: 'en' },
  ])('speaks the first language of a phone set to $phone', ({ phone, expected }) => {
    expect(pickLanguage(phone)).toBe(expected)
  })

  it('takes the next preference when the first one is not spoken', () => {
    expect(pickLanguage(['de-DE', 'fr-FR', 'en-US'])).toBe('fr')
  })

  it('does not mistake a language for another that starts the same way', () => {
    expect(pickLanguage(['frr-DE'])).toBe('en')
  })

  it.each([[[]], [['de-DE', 'ja-JP']]])('falls back on English for %j', (phone) => {
    expect(pickLanguage(phone)).toBe('en')
  })
})
