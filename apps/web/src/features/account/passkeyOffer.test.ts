import { afterEach, describe, expect, it } from 'vitest'
import { forgetKnownPasskey, keepKnownPasskey } from './knownPasskey'
import { closePasskeyOffer, expectPasskeyOffer, isPasskeyOfferDue } from './passkeyOffer'

afterEach(() => localStorage.clear())

describe('the offer of a passkey', () => {
  it('waits for a sign-in, and comes once for each phone', () => {
    expect(isPasskeyOfferDue()).toBe(false)
    expectPasskeyOffer()
    expect(isPasskeyOfferDue()).toBe(true)
    closePasskeyOffer()
    expectPasskeyOffer()
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it('stays away from a phone that has a passkey', () => {
    keepKnownPasskey('credential')
    expectPasskeyOffer()
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it('no longer comes once the phone has used a passkey', () => {
    expectPasskeyOffer()
    keepKnownPasskey('credential')
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it('waits for the next sign-in of a phone whose passkey was forgotten', () => {
    keepKnownPasskey('credential')
    forgetKnownPasskey('another')
    expectPasskeyOffer()
    expect(isPasskeyOfferDue()).toBe(false)
    forgetKnownPasskey('credential')
    expect(isPasskeyOfferDue()).toBe(false)
    expectPasskeyOffer()
    expect(isPasskeyOfferDue()).toBe(true)
  })
})
