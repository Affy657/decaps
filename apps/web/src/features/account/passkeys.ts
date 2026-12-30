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
  } catch (error) {
    if (error instanceof PasskeyFailure && error.problem === 'alreadyHere') closePasskeyOffer()
    throw error
  }
}

export async function createPasskey(): Promise<boolean> {
  const created = await createUnlessAlreadyHere()
  if (created === null) return false
  try {
    await keepPasskey(created)
  } catch (error) {
    if (isRefused(error, 'passkeyRefused', 'tooManyPasskeys')) {
      await forgetOnThisPhone(created.credential)
    }
    throw isRefused(error, 'passkeyRefused') ? new PasskeyFailure('notCreated') : error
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
  } catch (error) {
    if (isRefused(error, 'unknownPasskey')) await forgetPasskey(body.credential)
    throw error
  }
  if (isFromAnotherPhone) return true
  keepKnownPasskey(body.credential)
  closePasskeyOffer()
  return true
}
