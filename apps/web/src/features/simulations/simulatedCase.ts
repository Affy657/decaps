import type { Profile } from '@/shared/api/client'
import { NO_INSTALLATION_OFFER } from '@/features/account/installationOffer'
import { NO_COPY } from '@/shared/api/copies'
import { NO_NUMBER } from '@/shared/shownNumbers'
import type { SimulatedAnswers } from '@/shared/simulation/simulatedAnswers'
import type { Simulation } from '@/shared/simulation/simulation'
import { NO_WELCOME_TOUR } from '@/shared/welcomeTour'
import { memberAnswers } from './simulatedMember'

export type SimulatedCase = (profile: Profile) => Simulation

const NO_PASSKEY = { passkey: null, 'passkey-offer': null }

type CaseFacts = Partial<Omit<Simulation, 'path' | 'answers'>>

export const caseAt =
  (
    path: string,
    answersOf: SimulatedAnswers | ((profile: Profile) => SimulatedAnswers) = {},
    facts: CaseFacts = {},
  ): SimulatedCase =>
  (profile) => ({
    ...facts,
    kept: {
      ...NO_COPY,
      ...NO_PASSKEY,
      ...NO_INSTALLATION_OFFER,
      ...NO_NUMBER,
      ...NO_WELCOME_TOUR,
      ...facts.kept,
    },
    path,
    answers: {
      ...memberAnswers(profile),
      ...(typeof answersOf === 'function' ? answersOf(profile) : answersOf),
    },
  })
