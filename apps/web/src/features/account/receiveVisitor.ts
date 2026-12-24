import { replace, type LoaderFunctionArgs } from 'react-router'
import { googleAddress, toGoogleProblem, type GoogleProblem } from './googleSignIn'
import { keepInvitation } from './invitation'

export type VisitorData = {
  readonly googleAddress: string
  readonly problem: GoogleProblem | null
}

export async function receiveVisitor({
  request,
}: LoaderFunctionArgs): Promise<VisitorData | Response> {
  const { pathname, searchParams } = new URL(request.url)
  const invitation = searchParams.get('invitation')
  if (invitation !== null) {
    keepInvitation(invitation)
    return replace(pathname)
  }
  const problem = searchParams.get('problem')
  return {
    googleAddress: await googleAddress(),
    problem: problem === null ? null : toGoogleProblem(problem),
  }
}
