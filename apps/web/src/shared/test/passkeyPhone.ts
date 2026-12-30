import { vi } from 'vitest'

const bytes = (...values: number[]) => new Uint8Array(values).buffer

const CREATED = {
  rawId: bytes(255, 239, 190),
  response: { clientDataJSON: bytes(1), attestationObject: bytes(2) },
}

const SIGNED = {
  rawId: bytes(255, 239, 190),
  response: {
    clientDataJSON: bytes(1),
    authenticatorData: bytes(2),
    signature: bytes(3),
    userHandle: bytes(4),
  },
}

export function stubPasskeyPhone({ canCheckOwner = true, attachment = 'platform' } = {}) {
  const phone = {
    create: vi
      .fn<(asked: CredentialCreationOptions) => Promise<unknown>>()
      .mockResolvedValue(CREATED),
    get: vi
      .fn<(asked: CredentialRequestOptions) => Promise<unknown>>()
      .mockResolvedValue({ ...SIGNED, authenticatorAttachment: attachment }),
    signalUnknownCredential: vi.fn(() => Promise.resolve()),
  }
  vi.stubGlobal('PublicKeyCredential', {
    isUserVerifyingPlatformAuthenticatorAvailable: () => Promise.resolve(canCheckOwner),
    signalUnknownCredential: phone.signalUnknownCredential,
  })
  Object.defineProperty(navigator, 'credentials', { configurable: true, value: phone })
  return phone
}

export function forgetPasskeyPhone() {
  Reflect.deleteProperty(navigator, 'credentials')
  vi.unstubAllGlobals()
}
