import { describe, expect, it } from 'vitest'
import type { Gtin } from '@/shared/domain/gtin'
import { startAgreement } from './agreement'
import type { ScannedCode } from './scannedCode'

const beer = (gtin: string): ScannedCode => ({ kind: 'beer', gtin: gtin as Gtin })
const RIGHT = beer('02000000000015')
const MISREAD = beer('02000000000022')
const FRIEND: ScannedCode = { kind: 'member', username: 'Lucas' }

const answersTo = (engine: 'native' | 'zxing', codes: ScannedCode[]) => {
  const agreement = startAgreement(engine)
  return codes.map((code) => agreement.isReachedBy(code))
}

describe('the agreement of several pictures', () => {
  it('trusts the native reader once three pictures give the same beer', () => {
    expect(answersTo('native', [RIGHT, RIGHT, RIGHT])).toEqual([false, false, true])
  })

  it('trusts zxing, which reads fewer pictures, after two', () => {
    expect(answersTo('zxing', [RIGHT, RIGHT])).toEqual([false, true])
  })

  it('is not misled by a wrong code between two right ones', () => {
    expect(answersTo('native', [RIGHT, MISREAD, RIGHT, RIGHT])).toEqual([false, false, false, true])
  })

  it('trusts the QR code of a friend at once, since it corrects its own errors', () => {
    expect(answersTo('native', [FRIEND])).toEqual([true])
  })

  it('counts again from zero once the camera has left the beer', () => {
    const agreement = startAgreement('zxing')
    agreement.isReachedBy(RIGHT)
    agreement.startAgain()
    expect(agreement.isReachedBy(RIGHT)).toBe(false)
  })
})
