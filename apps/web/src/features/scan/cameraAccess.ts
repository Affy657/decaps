import { forget, keep, readKept } from '@/shared/storage'

const ACCESS_KEY = 'camera'
const ALLOWED = 'allowed'

export const rememberAccess = () => keep(ACCESS_KEY, ALLOWED)
export const forgetAccess = () => forget(ACCESS_KEY)
export const hasFilmedBefore = () => readKept(ACCESS_KEY) === ALLOWED

export async function isCameraAllowed(): Promise<boolean> {
  if (hasFilmedBefore()) return true
  try {
    const { state } = await navigator.permissions.query({ name: 'camera' })
    return state === 'granted'
  } catch {
    return false
  }
}
