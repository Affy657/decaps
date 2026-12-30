import type { NewPasskey, PasskeyBody, PasskeySessionBody } from '@/shared/api/client'
import { currentSimulation } from '@/shared/simulation/simulation'
import { startPasskeyCreation, startPasskeySignIn } from './accountApi'
import { knownPasskey, SIMULATED_PASSKEY } from './knownPasskey'
import { PasskeyFailure } from './passkeyFailure'

const APP_NAME = 'Décaps’'
const ES256 = -7
const RS256 = -257

type Signature = { readonly body: PasskeySessionBody; readonly isFromAnotherPhone: boolean }

const SIMULATED_CREATION: PasskeyBody = {
  credential: SIMULATED_PASSKEY,
  clientData: '',
  attestation: '',
}

const SIMULATED_SIGNATURE: Signature = {
  body: {
    credential: SIMULATED_PASSKEY,
    clientData: '',
    authenticatorData: '',
    signature: '',
    memberHandle: '',
  },
  isFromAnotherPhone: false,
}

function createSimulated(): PasskeyBody {
  if (knownPasskey() !== null) throw new PasskeyFailure('alreadyHere')
  return SIMULATED_CREATION
}

function fromBase64Url(text: string): ArrayBuffer {
  const characters = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(characters, (character) => character.codePointAt(0) ?? 0).buffer
}

function toBase64Url(content: ArrayBuffer): string {
  const characters = Array.from(new Uint8Array(content), (byte) => String.fromCodePoint(byte))
  return btoa(characters.join('')).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

const isNamed = (failure: unknown, name: string) =>
  failure instanceof DOMException && failure.name === name

const isFromPasskey = (answer: Credential | null): answer is PublicKeyCredential =>
  answer !== null && 'rawId' in answer

const isCreation = (
  response: AuthenticatorResponse,
): response is AuthenticatorAttestationResponse => 'attestationObject' in response

const isSignature = (response: AuthenticatorResponse): response is AuthenticatorAssertionResponse =>
  'signature' in response

async function unlessGivenUp<Answer>(
  asking: Promise<Answer>,
  otherwise: 'notCreated' | 'notUsed',
): Promise<Answer | null> {
  try {
    return await asking
  } catch (failure) {
    if (isNamed(failure, 'NotAllowedError')) return null
    throw new PasskeyFailure(isNamed(failure, 'InvalidStateError') ? 'alreadyHere' : otherwise)
  }
}

function askedOf(asked: NewPasskey): PublicKeyCredentialCreationOptions {
  return {
    rp: { name: APP_NAME },
    user: {
      id: fromBase64Url(asked.memberHandle),
      name: asked.username,
      displayName: asked.username,
    },
    challenge: fromBase64Url(asked.challenge),
    pubKeyCredParams: [ES256, RS256].map((alg) => ({ type: 'public-key', alg })),
    authenticatorSelection: {
      authenticatorAttachment: 'platform',
      residentKey: 'required',
      userVerification: 'required',
    },
    excludeCredentials: asked.knownCredentials.map((credential) => ({
      type: 'public-key',
      id: fromBase64Url(credential),
    })),
  }
}

export async function createOnThisPhone(): Promise<PasskeyBody | null> {
  if (currentSimulation() !== null) return createSimulated()
  const asked = await startPasskeyCreation()
  const created = await unlessGivenUp(
    navigator.credentials.create({ publicKey: askedOf(asked) }),
    'notCreated',
  )
  if (!isFromPasskey(created) || !isCreation(created.response)) return null
  return {
    credential: toBase64Url(created.rawId),
    clientData: toBase64Url(created.response.clientDataJSON),
    attestation: toBase64Url(created.response.attestationObject),
  }
}

export async function signWithThisPhone(): Promise<Signature | null> {
  if (currentSimulation() !== null) return SIMULATED_SIGNATURE
  const challenge = await startPasskeySignIn()
  const signed = await unlessGivenUp(
    navigator.credentials.get({
      publicKey: { challenge: fromBase64Url(challenge), userVerification: 'required' },
    }),
    'notUsed',
  )
  if (!isFromPasskey(signed) || !isSignature(signed.response)) return null
  const { clientDataJSON, authenticatorData, signature, userHandle } = signed.response
  return {
    body: {
      credential: toBase64Url(signed.rawId),
      clientData: toBase64Url(clientDataJSON),
      authenticatorData: toBase64Url(authenticatorData),
      signature: toBase64Url(signature),
      memberHandle: userHandle === null ? '' : toBase64Url(userHandle),
    },
    isFromAnotherPhone: signed.authenticatorAttachment === 'cross-platform',
  }
}

export async function forgetOnThisPhone(credentialId: string): Promise<void> {
  if (currentSimulation() !== null) return
  try {
    await PublicKeyCredential.signalUnknownCredential({ rpId: location.hostname, credentialId })
  } catch {
    return
  }
}

export async function canUsePasskeys(): Promise<boolean> {
  if (currentSimulation() !== null) return true
  if (!('PublicKeyCredential' in window)) return false
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
  } catch {
    return false
  }
}
