import { ApiError, type ApiErrorCode } from '@/shared/api/errors'
import type { PasskeyBody } from '@/shared/api/client'
import { keepPasskey, openPasskeySession } from './accountApi'
import { forgetKnownPasskey, keepKnownPasskey } from './knownPasskey'
import { PasskeyFailure } from './passkeyFailure'
import { closePasskeyOffer } from './passkeyOffer'
import { createOnThisPhone, forgetOnThisPhone, signWithThisPhone } from './phonePasskeys'

const isRefused = (failure: unknown, ...codes: readonly ApiErrorCode[]) =>
  failure instanceof ApiError && failure.code !== null && codes.includes(failure.code)

export async function forgetPasskey(credential: string): Promise<void> {
  forgetKnownPasskey(credential)
  await forgetOnThisPhone(credential)
}

async function createUnlessAlreadyHere(): Promise<PasskeyBody | null> {
  try {
    return await createOnThisPhone()
  } catch (failure) {
    if (failure instanceof PasskeyFailure && failure.problem === 'alreadyHere') closePasskeyOffer()
    throw failure
  }
}

export async function createPasskey(): Promise<boolean> {
  const created = await createUnlessAlreadyHere()
  if (created === null) return false
  try {
    await keepPasskey(created)
  } catch (failure) {
    if (isRefused(failure, 'passkeyRefused', 'tooManyPasskeys')) {
      await forgetOnThisPhone(created.credential)
    }
    throw isRefused(failure, 'passkeyRefused') ? new PasskeyFailure('notCreated') : failure
  }
  keepKnownPasskey(created.credential)
  closePasskeyOffer()
  return true
}

export async function signInWithPasskey(): Promise<boolean> {
  const signature = await signWithThisPhone()
  if (signature === null) return false
  const { body, isFromAnotherPhone } = signature
  try {
    await openPasskeySession(body)
  } catch (failure) {
    if (isRefused(failure, 'unknownPasskey')) await forgetPasskey(body.credential)
    throw failure
  }
  if (isFromAnotherPhone) return true
  keepKnownPasskey(body.credential)
  closePasskeyOffer()
  return true
}
