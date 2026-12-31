import { replace, type LoaderFunctionArgs } from 'react-router'
import { ApiError } from '@/shared/api/errors'
import { PATHS } from '@/shared/paths'
import { currentSimulation } from '@/shared/simulation/simulation'
import { forget, readKept } from '@/shared/storage'
import { openGoogleSession } from './accountApi'
import { readInvitation } from './invitation'
import { arrivalPath } from './inviter'
import { forgetPhoneOfLastMember } from './lastMember'
import { expectInstallationOffer } from './installationOffer'
import { expectPasskeyOffer } from './passkeyOffer'
import { forgetPendingCode } from './pendingCode'
import { hashScreenKey, readOrCreateScreenKey } from './screenKey'
import { forgetSignUp, keepSignUp } from './signUp'

const GOOGLE_PROBLEMS = ['refused', 'notInvited', 'addressExcluded', 'unmanagedAddress'] as const
export type GoogleProblem = (typeof GOOGLE_PROBLEMS)[number]

const START_ADDRESS = '/api/auth/google'
const SCREEN_KEY = 'google-screen-key'

export async function googleAddress(): Promise<string> {
  if (currentSimulation() !== null) return PATHS.googleReturn
  return `${START_ADDRESS}?screen=${await hashScreenKey(readOrCreateScreenKey(SCREEN_KEY))}`
}

export function toGoogleProblem(text: unknown): GoogleProblem {
  return GOOGLE_PROBLEMS.find((problem) => problem === text) ?? 'refused'
}

const backHome = (problem: GoogleProblem) => replace(`${PATHS.home}?problem=${problem}`)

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
    return backHome(toGoogleProblem(error instanceof ApiError ? error.code : null))
  }
}

export async function receiveGoogleReturn({ request }: LoaderFunctionArgs) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const screenKey = readKept(SCREEN_KEY)
  if (code === null || screenKey === null)
    return backHome(toGoogleProblem(searchParams.get('problem')))
  return openSessionWith(code, screenKey)
}
