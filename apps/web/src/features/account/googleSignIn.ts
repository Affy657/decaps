import { replace, type LoaderFunctionArgs } from 'react-router'
import { ApiError } from '@/shared/api/errors'
import { PATHS } from '@/shared/paths'
import { currentSimulation } from '@/shared/simulation/simulation'
import { forget, readKept } from '@/shared/storage'
import { openGoogleSession } from './accountApi'
import { forgetInvitation, readInvitation } from './invitation'
import { arrivalPath } from './inviter'
import { forgetPhoneOfLastMember } from './lastMember'
import { expectInstallationOffer } from './installationOffer'
import { expectPasskeyOffer } from './passkeyOffer'
import { forgetPendingCode } from './pendingCode'
import { hashScreenKey, readOrCreateScreenKey } from './screenKey'
import { forgetSignUp, keepSignUp } from './signUp'

const GOOGLE_PROBLEMS = ['refused', 'addressExcluded', 'unmanagedAddress'] as const
export type GoogleProblem = (typeof GOOGLE_PROBLEMS)[number]

const START_ADDRESS = '/api/auth/google'
const SCREEN_KEY = 'google-screen-key'

const PROBLEM = 'problem'
const NOT_INVITED = 'notInvited'

export const REFUSED_BY_GOOGLE_PATH = `${PATHS.invitation}?${PROBLEM}=${NOT_INVITED}`

export const isRefusedByGoogle = (address: URLSearchParams): boolean =>
  address.get(PROBLEM) === NOT_INVITED

export async function googleAddress(): Promise<string> {
  if (currentSimulation() !== null) return PATHS.googleReturn
  return `${START_ADDRESS}?screen=${await hashScreenKey(readOrCreateScreenKey(SCREEN_KEY))}`
}

function toGoogleProblem(text: unknown): GoogleProblem {
  return GOOGLE_PROBLEMS.find((problem) => problem === text) ?? 'refused'
}

export function googleProblemIn(address: URLSearchParams): GoogleProblem | null {
  const problem = address.get(PROBLEM)
  return problem === null ? null : toGoogleProblem(problem)
}

const backHome = (problem: GoogleProblem) => replace(`${PATHS.home}?${PROBLEM}=${problem}`)

function explainFailure(error: unknown) {
  const code = error instanceof ApiError ? error.code : null
  if (code !== NOT_INVITED) return backHome(toGoogleProblem(code))
  forgetInvitation()
  return replace(REFUSED_BY_GOOGLE_PATH)
}

async function openSessionWith(code: string, screenKey: string) {
  try {
    const isProfileNeeded = await openGoogleSession(code, screenKey, readInvitation())
    forget(SCREEN_KEY)
    forgetPendingCode()
    if (isProfileNeeded) {
      keepSignUp()
      return replace(PATHS.newProfile)
    }
    forgetSignUp()
    forgetPhoneOfLastMember()
    expectPasskeyOffer()
    expectInstallationOffer()
    return replace(arrivalPath())
  } catch (error) {
    return explainFailure(error)
  }
}

export async function receiveGoogleReturn({ request }: LoaderFunctionArgs) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const screenKey = readKept(SCREEN_KEY)
  if (code === null || screenKey === null)
    return backHome(googleProblemIn(searchParams) ?? 'refused')
  return openSessionWith(code, screenKey)
}
