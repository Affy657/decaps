import { describe, expect, it } from 'vitest'
import { expandUpcE, hasValidCheckDigit, toGtin } from './gtin'

describe('hasValidCheckDigit', () => {
  it('accepte un EAN-13 valide', () => {
    expect(hasValidCheckDigit('4006381333931')).toBe(true)
  })

  it('refuse un EAN-13 avec une mauvaise clé', () => {
    expect(hasValidCheckDigit('4006381333932')).toBe(false)
  })
})

describe('expandUpcE', () => {
  it('développe un UPC-E en UPC-A', () => {
    expect(expandUpcE('04252614')).toBe('042100005264')
  })
})

describe('toGtin', () => {
  it('complète un EAN-13 sur 14 chiffres', () => {
    expect(toGtin('4006381333931', 'ean_13')).toBe('04006381333931')
  })

  it('complète un EAN-8 sur 14 chiffres', () => {
    expect(toGtin('73513537', 'ean_8')).toBe('00000073513537')
  })

  it('complète un UPC-A sur 14 chiffres', () => {
    expect(toGtin('036000291452', 'upc_a')).toBe('00036000291452')
  })

  it('lit un UPC-E', () => {
    expect(toGtin('04252614', 'upc_e')).toBe('00042100005264')
  })

  it('lit le GTIN dans un QR GS1 Digital Link', () => {
    expect(toGtin('https://id.gs1.org/01/04006381333931/10/ABC', 'qr_code')).toBe('04006381333931')
  })

  it('lit le GTIN dans une chaîne GS1', () => {
    expect(toGtin('(01)04006381333931', 'qr_code')).toBe('04006381333931')
  })

  it('refuse un QR sans GTIN', () => {
    expect(toGtin('https://example.com/promo', 'qr_code')).toBeNull()
  })

  it('refuse un code avec une mauvaise clé', () => {
    expect(toGtin('4006381333932', 'ean_13')).toBeNull()
  })
})
