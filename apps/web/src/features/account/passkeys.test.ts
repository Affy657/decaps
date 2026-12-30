import { afterEach, describe, expect, it, vi } from 'vitest'
import { refusal, stubApi } from '@/shared/test/answers'
import { forgetPasskeyPhone, stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { DONE, refusing, startSimulation, stopSimulation } from '@/shared/simulation/simulation'
import { forgetKnownPasskey, keepKnownPasskey, knownPasskey } from './knownPasskey'
import { expectPasskeyOffer, isPasskeyOfferDue } from './passkeyOffer'
import { createPasskey, signInWithPasskey } from './passkeys'
import { canUsePasskeys } from './phonePasskeys'

const CREDENTIAL = '_---'

const CREATION = {
  challenge: 'AQID',
  memberHandle: 'BAUG',
  username: 'Adrien',
  knownCredentials: [CREDENTIAL],
}

const creating = () => ({
  'POST /me/passkeys/challenges': () => Response.json(CREATION),
  'POST /me/passkeys': () => new Response(null, { status: 204 }),
})

const signingIn = () => ({
  'POST /auth/passkeys/challenges': () => Response.json({ challenge: 'AQID' }),
  'POST /auth/passkeys/sessions': () => Response.json({ profileNeeded: false }),
})

const numbersOf = (source: BufferSource | undefined) => [...new Uint8Array(source as ArrayBuffer)]

const refusedByPhone = (name: string) => new DOMException('refused', name)

afterEach(() => {
  forgetPasskeyPhone()
  stopSimulation()
  localStorage.clear()
})

describe('canUsePasskeys', () => {
  it('asks for a phone that can check its owner', async () => {
    await expect(canUsePasskeys()).resolves.toBe(false)
    stubPasskeyPhone({ canCheckOwner: false })
    await expect(canUsePasskeys()).resolves.toBe(false)
    stubPasskeyPhone()
    await expect(canUsePasskeys()).resolves.toBe(true)
  })

  it('takes a phone that does not answer for one that cannot', async () => {
    vi.stubGlobal('PublicKeyCredential', {})
    await expect(canUsePasskeys()).resolves.toBe(false)
  })
})

describe('createPasskey', () => {
  it('creates it on this phone, for this member, then gives it to the server', async () => {
    const phone = stubPasskeyPhone()
    const requests = stubApi(creating())

    await expect(createPasskey()).resolves.toBe(true)

    const asked = phone.create.mock.calls[0]?.[0].publicKey
    expect(numbersOf(asked?.challenge)).toEqual([1, 2, 3])
    expect(numbersOf(asked?.user.id)).toEqual([4, 5, 6])
    expect(asked).toMatchObject({
      rp: { name: 'Décaps’' },
      user: { name: 'Adrien', displayName: 'Adrien' },
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        residentKey: 'required',
        userVerification: 'required',
      },
    })
    expect(numbersOf(asked?.excludeCredentials?.[0]?.id)).toEqual([255, 239, 190])
    expect(requests.at(-1)).toEqual({
      route: 'POST /me/passkeys',
      body: { credential: CREDENTIAL, clientData: 'AQ', attestation: 'Ag' },
    })
  })

  it('stops without a word when the member gives up', async () => {
    const phone = stubPasskeyPhone()
    phone.create.mockRejectedValue(refusedByPhone('NotAllowedError'))
    const requests = stubApi(creating())

    await expect(createPasskey()).resolves.toBe(false)
    expect(requests).toHaveLength(1)
  })

  it('remembers the passkey of this phone, and has nothing left to offer', async () => {
    stubPasskeyPhone()
    stubApi(creating())
    expectPasskeyOffer()
    await createPasskey()
    expect(knownPasskey()).toBe(CREDENTIAL)
    localStorage.removeItem('passkey')
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it.each([
    ['InvalidStateError', 'alreadyHere'],
    ['SecurityError', 'notCreated'],
  ])('says why the phone made none: %s', async (name, problem) => {
    stubPasskeyPhone().create.mockRejectedValue(refusedByPhone(name))
    stubApi(creating())
    await expect(createPasskey()).rejects.toMatchObject({ problem })
    expect(knownPasskey()).toBeNull()
  })

  it('offers nothing more to a phone that already has one', async () => {
    stubPasskeyPhone().create.mockRejectedValue(refusedByPhone('InvalidStateError'))
    stubApi(creating())
    expectPasskeyOffer()
    await expect(createPasskey()).rejects.toMatchObject({ problem: 'alreadyHere' })
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it.each([
    [refusal(400, 'passkeyRefused'), 1],
    [refusal(409, 'tooManyPasskeys'), 1],
    [refusal(500, 'unexpected'), 0],
  ])('lets the phone forget only what the server has refused', async (answer, times) => {
    const phone = stubPasskeyPhone()
    stubApi({ ...creating(), 'POST /me/passkeys': answer })
    await expect(createPasskey()).rejects.toBeInstanceOf(Error)
    expect(phone.signalUnknownCredential).toHaveBeenCalledTimes(times)
  })

  it('says that nothing was created when the server refuses the passkey', async () => {
    stubPasskeyPhone()
    stubApi({ ...creating(), 'POST /me/passkeys': refusal(400, 'passkeyRefused') })
    await expect(createPasskey()).rejects.toMatchObject({ problem: 'notCreated' })
  })

  it('keeps the reason of the server when the member has too many', async () => {
    stubPasskeyPhone()
    stubApi({ 'POST /me/passkeys/challenges': refusal(409, 'tooManyPasskeys') })
    await expect(createPasskey()).rejects.toMatchObject({ code: 'tooManyPasskeys' })
  })

  it('never asks the phone during a simulation', async () => {
    startSimulation({ path: '/', answers: { 'POST /me/passkeys': DONE } })
    await expect(canUsePasskeys()).resolves.toBe(true)
    await expect(createPasskey()).resolves.toBe(true)
    await expect(createPasskey()).rejects.toMatchObject({ problem: 'alreadyHere' })
  })
})

describe('signInWithPasskey', () => {
  it('lets the phone offer its passkeys, then opens the session', async () => {
    const phone = stubPasskeyPhone()
    const requests = stubApi(signingIn())

    await expect(signInWithPasskey()).resolves.toBe(true)

    const asked = phone.get.mock.calls[0]?.[0].publicKey
    expect(numbersOf(asked?.challenge)).toEqual([1, 2, 3])
    expect(asked?.userVerification).toBe('required')
    expect(asked?.allowCredentials).toBeUndefined()
    expect(requests.at(-1)).toEqual({
      route: 'POST /auth/passkeys/sessions',
      body: {
        credential: CREDENTIAL,
        clientData: 'AQ',
        authenticatorData: 'Ag',
        signature: 'Aw',
        memberHandle: 'BA',
      },
    })
  })

  it('stops without a word when the member gives up', async () => {
    const phone = stubPasskeyPhone()
    phone.get.mockRejectedValue(refusedByPhone('NotAllowedError'))
    stubApi(signingIn())

    await expect(signInWithPasskey()).resolves.toBe(false)
  })

  it('remembers which passkey this phone used', async () => {
    stubPasskeyPhone()
    stubApi(signingIn())
    await signInWithPasskey()
    expect(knownPasskey()).toBe(CREDENTIAL)
  })

  it('offers nothing more to a phone that signs in with its own passkey', async () => {
    stubPasskeyPhone()
    stubApi(signingIn())
    expectPasskeyOffer()
    await signInWithPasskey()
    forgetKnownPasskey(CREDENTIAL)
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it('does not take the passkey of another phone for its own', async () => {
    stubPasskeyPhone({ attachment: 'cross-platform' })
    stubApi(signingIn())
    await signInWithPasskey()
    expect(knownPasskey()).toBeNull()
  })

  it('says that the passkey did not work when the phone fails', async () => {
    stubPasskeyPhone().get.mockRejectedValue(refusedByPhone('SecurityError'))
    stubApi(signingIn())
    await expect(signInWithPasskey()).rejects.toMatchObject({ problem: 'notUsed' })
  })

  it('never asks the phone during a simulation', async () => {
    const answers = { 'POST /auth/passkeys/sessions': refusing(400, 'unknownPasskey') }
    startSimulation({ path: '/' })
    await expect(signInWithPasskey()).resolves.toBe(true)
    startSimulation({ path: '/', answers })
    await expect(signInWithPasskey()).rejects.toMatchObject({ code: 'unknownPasskey' })
  })

  it('tells the phone to forget a passkey that no longer opens anything', async () => {
    const phone = stubPasskeyPhone()
    keepKnownPasskey(CREDENTIAL)
    stubApi({ ...signingIn(), 'POST /auth/passkeys/sessions': refusal(400, 'unknownPasskey') })

    await expect(signInWithPasskey()).rejects.toMatchObject({ code: 'unknownPasskey' })

    expect(phone.signalUnknownCredential).toHaveBeenCalledWith({
      rpId: location.hostname,
      credentialId: CREDENTIAL,
    })
    expect(knownPasskey()).toBeNull()
  })

  it('keeps the reason of the refusal on a phone that cannot forget', async () => {
    stubPasskeyPhone().signalUnknownCredential.mockRejectedValue(new Error('not here'))
    stubApi({ ...signingIn(), 'POST /auth/passkeys/sessions': refusal(400, 'unknownPasskey') })
    await expect(signInWithPasskey()).rejects.toMatchObject({ code: 'unknownPasskey' })

    vi.stubGlobal('PublicKeyCredential', {})
    await expect(signInWithPasskey()).rejects.toMatchObject({ code: 'unknownPasskey' })
  })
})
