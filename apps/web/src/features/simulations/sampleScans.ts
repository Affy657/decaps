import type { AdditionAnswer, BeerSuggestion } from '@/shared/api/client'
import { GULL } from './sampleExtras'
import {
  CATALOG_BEER,
  EXPERIENCE_GAINS,
  FACTICE,
  FACTICE_IN_MANY_FORMATS,
  FACTICE_IN_TWO_FORMATS,
  INES,
  LONG_NAME,
  PROGRESS,
} from './sampleBeers'

type Outcome = AdditionAnswer['outcome']
export type AnswerTo<Name extends Outcome> = Extract<AdditionAnswer, { outcome: Name }>

const SHORT_WAIT_SECONDS = 5

export const NEW_BEER: AnswerTo<'newBeer'> = {
  outcome: 'newBeer',
  beer: FACTICE,
  discovered: false,
  format: 'bottle33',
  isFormatPicked: false,
  beerCount: 20,
  earnedExperience: 25,
  newTraits: { color: null, style: 'lager', brand: 'La Factice' },
  experienceGains: EXPERIENCE_GAINS,
  gainedTier: null,
  progress: PROGRESS,
  sentBy: [],
}

const BEFORE_BEER = {
  ...PROGRESS,
  experience: 160,
  levelProgress: 0.28,
  remainingExperience: 45,
}

const BEFORE_FORMAT = {
  ...PROGRESS,
  experience: 180,
  levelProgress: 0.62,
  remainingExperience: 25,
}

export const toAdd = (
  answer: AnswerTo<'newBeer'>,
  catalogBeer: AnswerTo<'notOwned'>['catalogBeer'],
  format: AnswerTo<'notOwned'>['format'],
): AnswerTo<'notOwned'> => ({
  outcome: 'notOwned',
  catalogBeer,
  discovered: answer.discovered,
  format,
  beerCount: answer.beerCount,
  earnedExperience: answer.earnedExperience,
  newTraits: answer.newTraits,
  experienceGains: answer.experienceGains,
  gainedTier: answer.gainedTier,
  progress: BEFORE_BEER,
  nextProgress: answer.progress,
})

export const LIMIT_REACHED: AnswerTo<'limitReached'> = {
  outcome: 'limitReached',
  scannedBeer: {
    id: CATALOG_BEER.id,
    name: 'La Factice Blonde',
    brand: 'La Factice',
    variant: 'Blonde',
    style: 'lager',
    color: 'blonde',
    alcoholByVolume: 5.5,
    format: 'bottle33',
    volumeCentiliters: 33,
    catalogPhoto: null,
  },
  waitSeconds: SHORT_WAIT_SECONDS,
}

export const OUTCOMES: { readonly [Name in Outcome]: AnswerTo<Name> } = {
  newBeer: NEW_BEER,
  newFormat: {
    outcome: 'newFormat',
    beer: { ...FACTICE_IN_TWO_FORMATS, rating: 4 },
    format: 'can50',
    isFormatPicked: true,
    earnedExperience: 5,
    gainedTier: null,
    progress: PROGRESS,
  },
  alreadyOwned: {
    outcome: 'alreadyOwned',
    beer: { ...FACTICE, rating: 4 },
    format: 'bottle33',
    isFormatPicked: true,
  },
  notOwned: toAdd(NEW_BEER, CATALOG_BEER, 'bottle33'),
  otherFormatOwned: {
    outcome: 'otherFormatOwned',
    beer: { ...FACTICE, rating: 4 },
    format: 'can50',
    earnedExperience: 5,
    gainedTier: null,
    progress: BEFORE_FORMAT,
    nextProgress: PROGRESS,
  },
  formatNeeded: { outcome: 'formatNeeded', beerId: FACTICE.id, beerName: FACTICE.name },
  limitReached: LIMIT_REACHED,
  pack: { outcome: 'pack' },
  notABeer: { outcome: 'notABeer', extra: GULL, owned: null },
  unknownCode: { outcome: 'unknownCode', isFirstAddition: false },
}

export const MANY_FORMATS_OWNED: AnswerTo<'otherFormatOwned'> = {
  ...OUTCOMES.otherFormatOwned,
  beer: FACTICE_IN_MANY_FORMATS,
  format: 'bottle75',
}

const LEVEL_UP = {
  ...PROGRESS,
  experience: 206,
  level: 6,
  levelProgress: 0.02,
  remainingExperience: 60,
}

export const LEVEL_GAINED: AnswerTo<'newBeer'> = { ...NEW_BEER, progress: LEVEL_UP }
export const TIER_GAINED: AnswerTo<'newBeer'> = {
  ...NEW_BEER,
  progress: { ...LEVEL_UP, tier: 'silver' },
  gainedTier: 'silver',
}
export const FIRST_BEER: AnswerTo<'newBeer'> = {
  ...NEW_BEER,
  beerCount: 1,
  newTraits: { color: 'blonde', style: 'lager', brand: 'La Factice' },
  earnedExperience: 35,
  progress: {
    experience: 35,
    level: 2,
    levelProgress: 0.5,
    remainingExperience: 25,
    tier: null,
  },
}
export const DISCOVERY: AnswerTo<'newBeer'> = {
  ...NEW_BEER,
  discovered: true,
  earnedExperience: 45,
}
export const SENT_BY_FRIEND: AnswerTo<'newBeer'> = { ...NEW_BEER, sentBy: [INES] }
const suggestionOf = ({
  id,
  name,
  color,
  alcoholByVolume,
  catalogPhoto,
}: Omit<BeerSuggestion, 'alcoholFree' | 'isToFind'>): BeerSuggestion => ({
  id,
  name,
  color,
  alcoholByVolume,
  alcoholFree: false,
  catalogPhoto,
  isToFind: false,
})
export const LOOK_ALIKE: BeerSuggestion = suggestionOf(FACTICE)
export const LOOK_ALIKES: readonly BeerSuggestion[] = [
  LOOK_ALIKE,
  suggestionOf(CATALOG_BEER),
  {
    ...suggestionOf(CATALOG_BEER),
    id: 'pipeau-interminable',
    name: LONG_NAME,
    color: null,
    alcoholByVolume: null,
    isToFind: true,
  },
]
export const ALCOHOL_FREE_TWIN: BeerSuggestion = {
  ...LOOK_ALIKE,
  id: 'factice-sans-alcool',
  name: 'La Factice Sans Alcool',
  alcoholByVolume: 0,
  alcoholFree: true,
}
export const LONG_NAMED: AnswerTo<'newBeer'> = {
  ...NEW_BEER,
  beer: { ...FACTICE, name: LONG_NAME, brand: LONG_NAME },
}
