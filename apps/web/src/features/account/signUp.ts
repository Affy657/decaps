import { forget, keep, readKept } from '@/shared/storage'

const SIGN_UP = 'sign-up'
const LIFETIME_MS = 1_800_000

export const keepSignUp = () => keep(SIGN_UP, String(Date.now()))

export const forgetSignUp = () => forget(SIGN_UP)

export function isSigningUp(): boolean {
  const startedAt = Number(readKept(SIGN_UP) ?? 0)
  return Date.now() - startedAt < LIFETIME_MS
}
