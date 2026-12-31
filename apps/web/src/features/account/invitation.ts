import { keep, readKept } from '@/shared/storage'

const INVITATION = 'invitation'

const isEmpty = (code: string) => code.trim() === ''

export function readInvitation(): string | null {
  const code = readKept(INVITATION)
  return code === null || isEmpty(code) ? null : code
}

export function keepInvitation(code: string): void {
  if (!isEmpty(code)) keep(INVITATION, code)
}

export const invitationIn = (address: URLSearchParams): string | null => address.get(INVITATION)

export const invitationAfter = (asked: string | null): string | null =>
  asked === null || isEmpty(asked) ? readInvitation() : asked

export const withInvitation = (address: string, invitation: string): string =>
  `${address}?${new URLSearchParams({ [INVITATION]: invitation }).toString()}`
