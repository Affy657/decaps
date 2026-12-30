import { beerWith, EXPERIENCE_GAINS } from '@/features/collection/testBeers'
import type { AnswerTo } from './useScan'

export const LEVEL_GAINED: AnswerTo<'newBeer'> = {
  outcome: 'newBeer',
  beer: beerWith(),
  discovered: false,
  format: 'bottle33',
  isFormatPicked: false,
  beerCount: 20,
  earnedExperience: 10,
  newTraits: { color: null, style: null, brand: null },
  experienceGains: EXPERIENCE_GAINS,
  gainedTier: null,
  sentBy: [],
  progress: {
    experience: 210,
    level: 6,
    levelProgress: 0,
    remainingExperience: 70,
    tier: 'silver',
  },
}
