import { forget, keep, readKept } from '@/shared/storage'

const INVITATION = 'invitation'

export const isInvitation = (code: string | null): code is string =>
  code !== null && code.trim() !== ''

export function readInvitation(): string | null {
  const code = readKept(INVITATION)
  return isInvitation(code) ? code : null
}

export function keepInvitation(code: string): void {
  if (isInvitation(code)) keep(INVITATION, code)
}

export const forgetInvitation = () => forget(INVITATION)

export const invitationIn = (address: URLSearchParams): string | null => address.get(INVITATION)

export const invitationAfter = (asked: string | null): string | null =>
  isInvitation(asked) ? asked : readInvitation()

export const withInvitation = (address: string, invitation: string): string =>
  `${address}?${new URLSearchParams({ [INVITATION]: invitation }).toString()}`
