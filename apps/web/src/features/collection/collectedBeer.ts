import { ownPhotoOf, photoOf } from '@/features/beers/beerPhotos'
import type {
  ExperienceGains,
  FirstTimes,
  OwnedBeer,
  Progress,
  TierStep,
} from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { toRating, type Rating } from '@/shared/domain/rating'
import { toTaste, type Taste } from '@/shared/domain/taste'

export type CollectedFormat = Pick<
  OwnedBeer['formats'][number],
  'format' | 'addedAt' | 'correctableCode'
>

export const AWAITED_FIELDS = ['alcoholByVolume', 'color', 'style'] as const
export type AwaitedField = (typeof AWAITED_FIELDS)[number]

export type CollectedBeer = Readonly<
  Pick<
    OwnedBeer,
    | 'id'
    | 'name'
    | 'color'
    | 'style'
    | 'alcoholByVolume'
    | 'addedAt'
    | 'liked'
    | 'catalogPhoto'
    | 'catalogPhotos'
    | 'ownPhotos'
    | 'missingPhotos'
    | 'knownFormats'
    | 'favoriteFormat'
  >
> & {
  readonly rating: Rating | null
  readonly taste: Taste
  readonly awaitedFields: readonly AwaitedField[]
  readonly formats: readonly [CollectedFormat, ...CollectedFormat[]]
}

export type Collection = {
  readonly beers: readonly CollectedBeer[]
  readonly favorites: readonly string[]
  readonly progress: Progress
  readonly tiers: readonly TierStep[]
  readonly firstTimes: FirstTimes
  readonly experienceGains: ExperienceGains
}

type CollectedAnswer = Omit<OwnedBeer, 'brand' | 'variant'>

export function toCollectedBeer(beer: CollectedAnswer): CollectedBeer {
  const { id, name, color, style, alcoholByVolume, addedAt, liked } = beer
  const { rating, taste, formats, favoriteFormat, awaitedFields } = beer
  const { catalogPhoto, catalogPhotos, ownPhotos, missingPhotos, knownFormats } = beer
  const [firstFormat, ...otherFormats] = formats
  if (firstFormat === undefined) throw new Error(`${name} has no format.`)
  return {
    id,
    name,
    color,
    style,
    alcoholByVolume,
    addedAt,
    liked,
    catalogPhoto,
    catalogPhotos,
    ownPhotos,
    missingPhotos: missingPhotos.filter((format) => photoOf({ name, format }) === undefined),
    knownFormats,
    awaitedFields: AWAITED_FIELDS.filter((field) => awaitedFields.includes(field)),
    rating: rating === null ? null : toRating(rating),
    taste: toTaste(taste),
    formats: [firstFormat, ...otherFormats],
    favoriteFormat,
  }
}

export function isPhotoToRetake(beer: CollectedBeer, format: BeerFormat): boolean {
  return beer.missingPhotos.includes(format) && ownPhotoOf(beer, format) !== undefined
}

export function favoriteFormatOf({ formats, favoriteFormat }: CollectedBeer): BeerFormat {
  const shown = formats.find(({ format }) => format === favoriteFormat) ?? formats[0]
  return shown.format
}
