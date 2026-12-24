import { memberPath, PATHS } from '@/shared/paths'
import { forget, keep, readKept } from '@/shared/storage'

const INVITER = 'inviter'

export const keepInviter = (username: string) => keep(INVITER, username)

export const forgetInviter = () => forget(INVITER)

export function arrivalPath(): string {
  const inviter = readKept(INVITER)
  return inviter === null ? PATHS.collection : memberPath(inviter)
}
