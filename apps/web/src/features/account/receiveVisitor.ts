import { replace, type LoaderFunctionArgs } from 'react-router'
import { isEmbeddedBrowser } from './embeddedBrowser'
import { googleAddress, googleProblemIn, type GoogleProblem } from './googleSignIn'
import {
  invitationAfter,
  invitationIn,
  keepInvitation,
  readInvitation,
  withInvitation,
} from './invitation'
import { saysAccount } from './knownAccount'
import { canUseKnownPasskey } from './knownPasskey'

export type VisitorData = {
  readonly googleAddress: string
  readonly isAsked: boolean
  readonly problem: GoogleProblem | null
}

const invitationToShow = (asked: string | null) =>
  isEmbeddedBrowser() ? invitationAfter(asked) : null

const isAskedForInvitation = (address: URLSearchParams) =>
  readInvitation() === null && !saysAccount(address) && !canUseKnownPasskey()

export async function receiveVisitor({
  request,
}: LoaderFunctionArgs): Promise<VisitorData | Response> {
  const { pathname, searchParams } = new URL(request.url)
  const asked = invitationIn(searchParams)
  if (asked !== null) keepInvitation(asked)
  const shown = invitationToShow(asked)
  if (asked !== shown) return replace(shown === null ? pathname : withInvitation(pathname, shown))
  const problem = googleProblemIn(searchParams)
  return {
    googleAddress: await googleAddress(),
    isAsked: problem === null && isAskedForInvitation(searchParams),
    problem,
  }
}
