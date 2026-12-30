import { replace, type LoaderFunctionArgs } from 'react-router'
import { ApiError } from '@/shared/api/errors'
import { PATHS } from '@/shared/paths'
import { currentSimulation } from '@/shared/simulation/simulation'
import { forget, keep, readKept } from '@/shared/storage'
import { forgetWelcomeTour } from '@/shared/welcomeTour'
import { openGoogleSession } from './accountApi'
import { readInvitation } from './invitation'
import { arrivalPath } from './inviter'
import { expectPasskeyOffer } from './passkeyOffer'
import { createScreenKey, hashScreenKey } from './screenKey'
import { forgetSignUp, keepSignUp } from './signUp'

const GOOGLE_PROBLEMS = ['refused', 'notInvited', 'addressExcluded', 'unmanagedAddress'] as const
export type GoogleProblem = (typeof GOOGLE_PROBLEMS)[number]

const START_ADDRESS = '/api/auth/google'
const SCREEN_KEY = 'google-screen-key'

function readOrCreateScreenKey(): string {
  const kept = readKept(SCREEN_KEY)
  if (kept !== null) return kept
  const key = createScreenKey()
  keep(SCREEN_KEY, key)
  return key
}

export async function googleAddress(): Promise<string> {
  if (currentSimulation() !== null) return PATHS.googleReturn
  return `${START_ADDRESS}?screen=${await hashScreenKey(readOrCreateScreenKey())}`
}

export function toGoogleProblem(text: unknown): GoogleProblem {
  return GOOGLE_PROBLEMS.find((problem) => problem === text) ?? 'refused'
}

const backHome = (problem: GoogleProblem) => replace(`${PATHS.home}?problem=${problem}`)

async function openSessionWith(code: string, screenKey: string) {
  try {
    const isProfileNeeded = await openGoogleSession(code, screenKey, readInvitation())
    forget(SCREEN_KEY)
    if (isProfileNeeded) {
      keepSignUp()
      return replace(PATHS.newProfile)
    }
    forgetSignUp()
    forgetWelcomeTour()
    expectPasskeyOffer()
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
