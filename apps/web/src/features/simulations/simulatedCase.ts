import type { Profile } from '@/shared/api/client'
import { NO_COPY } from '@/shared/api/copies'
import type { SimulatedAnswers } from '@/shared/simulation/simulatedAnswers'
import type { Simulation } from '@/shared/simulation/simulation'
import { memberAnswers } from './simulatedMember'

export type SimulatedCase = (profile: Profile) => Simulation

type CaseFacts = Partial<Omit<Simulation, 'path' | 'answers'>>

export const caseAt =
  (
    path: string,
    answersOf: SimulatedAnswers | ((profile: Profile) => SimulatedAnswers) = {},
    facts: CaseFacts = {},
  ): SimulatedCase =>
  (profile) => ({
    ...facts,
    kept: { ...NO_COPY, ...facts.kept },
    path,
    answers: {
      ...memberAnswers(profile),
      ...(typeof answersOf === 'function' ? answersOf(profile) : answersOf),
    },
  })
