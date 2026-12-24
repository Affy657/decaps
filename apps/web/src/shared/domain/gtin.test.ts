import { describe, expect, it } from 'vitest'
import { expandUpcE, firstGtin, hasValidCheckDigit, printedCode, toGtin, type Gtin } from './gtin'

describe('hasValidCheckDigit', () => {
  it('accepts a valid EAN-13', () => {
    expect(hasValidCheckDigit('4006381333931')).toBe(true)
  })

  it('rejects an EAN-13 with a wrong check digit', () => {
    expect(hasValidCheckDigit('4006381333932')).toBe(false)
  })
})

describe('expandUpcE', () => {
  it.each([
    ['04252614', '042100005264'],
    ['01234531', '012300000451'],
    ['01234543', '012340000053'],
    ['01234558', '012345000058'],
    ['01234596', '012345000096'],
  ])('expands %s into %s', (upcE, upcA) => {
    expect(expandUpcE(upcE)).toBe(upcA)
  })
})

describe('toGtin', () => {
  it('pads an EAN-13 to 14 digits', () => {
    expect(toGtin('4006381333931', 'ean_13')).toBe('04006381333931')
  })

  it('pads an EAN-8 to 14 digits', () => {
    expect(toGtin('73513537', 'ean_8')).toBe('00000073513537')
  })

  it('pads a UPC-A to 14 digits', () => {
    expect(toGtin('036000291452', 'upc_a')).toBe('00036000291452')
  })

  it('reads a UPC-E', () => {
    expect(toGtin('04252614', 'upc_e')).toBe('00042100005264')
  })

  it('reads the GTIN from a GS1 Digital Link QR code', () => {
    expect(toGtin('https://id.gs1.org/01/04006381333931/10/ABC', 'qr_code')).toBe('04006381333931')
  })

  it('reads the GTIN from a GS1 element string', () => {
    expect(toGtin('(01)04006381333931', 'qr_code')).toBe('04006381333931')
  })

  it('reads the GTIN from a GS1 element string without parentheses', () => {
    expect(toGtin('0104006381333931', 'qr_code')).toBe('04006381333931')
  })

  it('keeps a 14-digit code that starts like an element string', () => {
    expect(toGtin('01234567890128', 'qr_code')).toBe('01234567890128')
  })

  it('rejects a QR code without a GTIN', () => {
    expect(toGtin('https://example.com/promo', 'qr_code')).toBeNull()
  })

  it('rejects a code with a wrong check digit', () => {
    expect(toGtin('4006381333932', 'ean_13')).toBeNull()
  })
})

describe('firstGtin', () => {
  it('skips the codes that are not a GTIN', () => {
    const codes = [
      { rawValue: 'https://example.com/promo', format: 'qr_code' },
      { rawValue: '4006381333931', format: 'ean_13' },
    ]
    expect(firstGtin(codes)).toBe('04006381333931')
  })

  it('finds nothing without a GTIN', () => {
    expect(firstGtin([{ rawValue: '4006381333932', format: 'ean_13' }])).toBeNull()
  })
})

describe('printedCode', () => {
  it.each([
    ['02000000000015', '2 000000 000015'],
    ['00000096385074', '9638 5074'],
    ['12000000000012', '12 000000 000012'],
  ])('writes %s as on the bottle, %s', (gtin, printed) => {
    expect(printedCode(gtin as Gtin)).toBe(printed)
  })
})
