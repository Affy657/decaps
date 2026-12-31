import { replace, type LoaderFunctionArgs } from 'react-router'
import { isEmbeddedBrowser } from './embeddedBrowser'
import { googleAddress, toGoogleProblem, type GoogleProblem } from './googleSignIn'
import { invitationAfter, invitationIn, keepInvitation, withInvitation } from './invitation'

export type VisitorData = {
  readonly googleAddress: string
  readonly problem: GoogleProblem | null
}

const invitationToShow = (asked: string | null) =>
  isEmbeddedBrowser() ? invitationAfter(asked) : null

export async function receiveVisitor({
  request,
}: LoaderFunctionArgs): Promise<VisitorData | Response> {
  const { pathname, searchParams } = new URL(request.url)
  const asked = invitationIn(searchParams)
  if (asked !== null) keepInvitation(asked)
  const shown = invitationToShow(asked)
  if (asked !== shown) return replace(shown === null ? pathname : withInvitation(pathname, shown))
  const problem = searchParams.get('problem')
  return {
    googleAddress: await googleAddress(),
    problem: problem === null ? null : toGoogleProblem(problem),
  }
}
