import type {
  CatalogPhoto,
  ExperienceGains,
  FirstTimes,
  FormatPhoto,
  OwnPhoto,
  Progress,
  Tier,
  TierStep,
} from '@/shared/api/client'
import { changeCopy } from '@/shared/api/copies'
import { BEER_COLORS, BEER_STYLES } from '@/shared/domain/beer'
import { FORMAT_KINDS, type BeerFormat } from '@/shared/domain/format'
import { RATING_VALUES } from '@/shared/domain/rating'
import { INTENSITIES, type Taste } from '@/shared/domain/taste'
import { codeOf, isFlag, isNumber, isText, listOf, objectOf, oneOf, orNull } from '@/shared/guards'
import {
  AWAITED_FIELDS,
  type CollectedBeer,
  type CollectedFormat,
  type Collection,
} from './collectedBeer'

const isColor = oneOf(BEER_COLORS)
const isStyle = oneOf(BEER_STYLES)
const isFormat = codeOf<BeerFormat>(FORMAT_KINDS)
const isIntensity = orNull(oneOf(INTENSITIES))
const isTier = codeOf<Tier>({
  copper: true,
  silver: true,
  gold: true,
  ruby: true,
  emerald: true,
  brewer: true,
})

const isCollectedFormat = objectOf<CollectedFormat>({
  format: isFormat,
  addedAt: isText,
  correctableCode: orNull(isText),
})

const hasFormats = (value: unknown): value is CollectedBeer['formats'] =>
  listOf(isCollectedFormat)(value) && value.length > 0

const isCollectedBeer = objectOf<CollectedBeer>({
  id: isText,
  name: isText,
  color: orNull(isColor),
  style: orNull(isStyle),
  alcoholByVolume: orNull(isNumber),
  addedAt: isText,
  liked: isFlag,
  catalogPhoto: orNull(objectOf<CatalogPhoto>({ small: isText, large: isText })),
  catalogPhotos: listOf(objectOf<FormatPhoto>({ format: isFormat, small: isText, large: isText })),
  ownPhotos: listOf(objectOf<OwnPhoto>({ format: isFormat, address: isText })),
  missingPhotos: listOf(isFormat),
  knownFormats: listOf(isFormat),
  awaitedFields: listOf(oneOf(AWAITED_FIELDS)),
  favoriteFormat: orNull(isFormat),
  rating: orNull(oneOf(RATING_VALUES)),
  taste: objectOf<Taste>({
    bitter: isIntensity,
    sweet: isIntensity,
    sour: isIntensity,
    fruity: isIntensity,
    roasted: isIntensity,
  }),
  formats: hasFormats,
})

export const isCollection = objectOf<Collection>({
  beers: listOf(isCollectedBeer),
  favorites: listOf(isText),
  progress: objectOf<Progress>({
    experience: isNumber,
    level: isNumber,
    levelProgress: isNumber,
    remainingExperience: isNumber,
    tier: orNull(isTier),
  }),
  tiers: listOf(
    objectOf<TierStep>({ tier: isTier, level: isNumber, remainingExperience: isNumber }),
  ),
  firstTimes: objectOf<FirstTimes>({
    colors: listOf(isColor),
    styles: listOf(isStyle),
    brandCount: isNumber,
  }),
  experienceGains: objectOf<ExperienceGains>({
    newBeer: isNumber,
    newFormat: isNumber,
    newColor: isNumber,
    newStyle: isNumber,
    newBrand: isNumber,
    discoveredBeer: isNumber,
    newCode: isNumber,
    beerPhoto: isNumber,
    correction: isNumber,
  }),
})

export const changeCopiedCollection = (change: (collection: Collection) => Collection) =>
  changeCopy('collection', isCollection, change)
