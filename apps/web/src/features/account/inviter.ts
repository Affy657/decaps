import { memberPath, PATHS } from '@/shared/paths'
import { forget, keep, readKept } from '@/shared/storage'

const INVITER = 'inviter'
const ASKED_PAGE = 'asked-page'

export const keepInviter = (username: string) => keep(INVITER, username)

export const forgetInviter = () => forget(INVITER)

export const keepAskedPage = (path: string) => keep(ASKED_PAGE, path)

export const forgetAskedPage = () => forget(ASKED_PAGE)

export function arrivalPath(): string {
  const asked = readKept(ASKED_PAGE)
  if (asked !== null) return asked
  const inviter = readKept(INVITER)
  return inviter === null ? PATHS.collection : memberPath(inviter)
}
