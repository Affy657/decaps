import { describe, expect, it } from 'vitest'
import { profileLinkPath } from '@/shared/paths'
import { firstUsefulCode, isSameCode, type ScannedCode } from './scannedCode'

const BEER = { rawValue: '2000000000015', format: 'ean_13' }
const qrCode = (rawValue: string) => ({ rawValue, format: 'qr_code' })
const here = (path: string) => qrCode(new URL(path, window.location.origin).href)

const LUCAS: ScannedCode = { kind: 'member', username: 'Lucas' }
const FACTICE = firstUsefulCode([BEER])

describe('firstUsefulCode', () => {
  it('finds a beer', () => {
    expect(FACTICE).toEqual({ kind: 'beer', gtin: '02000000000015' })
  })

  it.each(['Lucas', 'Zoé', 'jean-luc_2.0'])('finds the member that %s shares', (username) => {
    expect(firstUsefulCode([here(profileLinkPath(username))])).toEqual({ kind: 'member', username })
  })

  it('finds the member behind an invitation', () => {
    expect(firstUsefulCode([here('/Lucas?invitation=secret')])).toEqual(LUCAS)
  })

  it('prefers the beer when both are in the picture', () => {
    expect(firstUsefulCode([here('/Lucas'), BEER])).toEqual(FACTICE)
  })

  it('looks past a QR code that means nothing here', () => {
    expect(firstUsefulCode([qrCode('https://example.com/Lucas'), here('/Lucas')])).toEqual(LUCAS)
  })

  it.each([
    ['another site', 'https://example.com/Lucas'],
    ['a site that starts like ours', `${window.location.origin}.example.com/Lucas`],
    ['our name in front of another site', `http://${window.location.host}@example.com/Lucas`],
    ['a script', 'javascript:alert(1)'],
    ['a text', 'Lucas'],
    ['a network', 'WIFI:S:Bar;T:WPA;P:secret;;'],
  ])('ignores %s', (_, text) => {
    expect(firstUsefulCode([qrCode(text)])).toBeNull()
  })

  it.each(['/', '/app', '/privacy', '/app/collection', '/Lucas/more', '/%E0%A4%A'])(
    'ignores %s, which is not a profile',
    (path) => {
      expect(firstUsefulCode([here(path)])).toBeNull()
    },
  )

  it('finds nothing without a code', () => {
    expect(firstUsefulCode([])).toBeNull()
  })
})

describe('isSameCode', () => {
  it('tells two beers apart', () => {
    const other = firstUsefulCode([{ rawValue: '2000000000022', format: 'ean_13' }])
    expect(isSameCode(FACTICE, firstUsefulCode([BEER]))).toBe(true)
    expect(isSameCode(FACTICE, other)).toBe(false)
  })

  it('tells two members apart', () => {
    expect(isSameCode(LUCAS, { ...LUCAS })).toBe(true)
    expect(isSameCode(LUCAS, { kind: 'member', username: 'Lucie' })).toBe(false)
  })

  it('never takes a member for a beer', () => {
    expect(isSameCode(FACTICE, { kind: 'member', username: '02000000000015' })).toBe(false)
  })

  it('knows no code from none', () => {
    expect(isSameCode(null, LUCAS)).toBe(false)
  })
})
