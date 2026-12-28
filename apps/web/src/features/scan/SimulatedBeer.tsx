import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import { NewBeer } from './NewBeer'
import type { AnswerTo } from './useScan'

const SIMULATED_ANSWER: AnswerTo<'newBeer'> = {
  outcome: 'newBeer',
  beer: {
    id: 'simulated',
    name: 'La Factice Blonde',
    color: 'blonde',
    style: 'lager',
    alcoholByVolume: 5.5,
    addedAt: '2026-12-25T12:00:00Z',
    rating: null,
    liked: false,
    taste: UNKNOWN_TASTE,
    photo: null,
    catalogPhoto: null,
    formats: [{ format: 'bottle33', addedAt: '2026-12-25T12:00:00Z', correctableCode: null }],
    favoriteFormat: null,
  },
  format: 'bottle33',
  isFormatPicked: false,
  beerCount: 20,
  earnedExperience: 25,
  newTraits: { color: null, style: 'lager', brand: 'La Factice' },
  experienceGains: {
    newBeer: 10,
    newFormat: 5,
    newColor: 10,
    newStyle: 10,
    newBrand: 5,
    discoveredBeer: 20,
    newCode: 5,
    correction: 5,
  },
  gainedTier: null,
  sentBy: [],
  progress: {
    experience: 185,
    level: 5,
    levelProgress: 0.55,
    remainingExperience: 20,
    tier: 'copper',
  },
}

export function SimulatedBeer({ onScanAgain }: { readonly onScanAgain: () => void }) {
  return <NewBeer answer={SIMULATED_ANSWER} isSimulated onScanAgain={onScanAgain} />
}
