import { replace, type LoaderFunctionArgs } from 'react-router'
import { PATHS } from '@/shared/paths'
import { googleAddress, toGoogleProblem, type GoogleProblem } from './googleSignIn'
import { keepInvitation } from './invitation'

export type HomeData = {
  readonly googleAddress: string
  readonly problem: GoogleProblem | null
}

export async function openHome({ request }: LoaderFunctionArgs): Promise<HomeData | Response> {
  const { searchParams } = new URL(request.url)
  const invitation = searchParams.get('invitation')
  if (invitation !== null) {
    keepInvitation(invitation)
    return replace(PATHS.home)
  }
  const problem = searchParams.get('problem')
  return {
    googleAddress: await googleAddress(),
    problem: problem === null ? null : toGoogleProblem(problem),
  }
}
