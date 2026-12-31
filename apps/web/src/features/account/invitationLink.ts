import { PATHS, profileLinkPath, usernameInLink } from '@/shared/paths'
import { invitationIn, isInvitation, withInvitation } from './invitation'

const LINKS = /https?:\/\/[^\s<>()"«»]+/g
const END_OF_SENTENCE = /[.,;!]$/

function addressIn(text: string): URL | null {
  try {
    return new URL(text)
  } catch {
    return null
  }
}

function invitationPathOf(link: string): string | null {
  const address = addressIn(link)
  if (address === null) return null
  const { origin, searchParams } = address
  const invitation = invitationIn(searchParams)
  if (origin !== window.location.origin || !isInvitation(invitation)) return null
  const username = usernameInLink(link)
  return withInvitation(username === null ? PATHS.home : profileLinkPath(username), invitation)
}

export function invitationPathIn(text: string): string | null {
  for (const link of text.match(LINKS) ?? []) {
    const path = invitationPathOf(link.replace(END_OF_SENTENCE, ''))
    if (path !== null) return path
  }
  return null
}
