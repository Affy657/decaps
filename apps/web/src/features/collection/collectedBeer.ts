import { photoOf } from '@/features/beers/beerPhotos'
import type {
  ExperienceGains,
  FirstTimes,
  MemberBeer,
  OwnedBeer,
  Progress,
  TierStep,
} from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { toRating, type Rating } from '@/shared/domain/rating'
import { toTaste, UNKNOWN_TASTE, type Taste } from '@/shared/domain/taste'

export type CollectedFormat = Pick<
  OwnedBeer['formats'][number],
  'format' | 'addedAt' | 'correctableCode'
>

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
    | 'photo'
    | 'catalogPhoto'
    | 'awaitsPhoto'
    | 'favoriteFormat'
  >
> & {
  readonly rating: Rating | null
  readonly taste: Taste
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
  const { id, name, color, style, alcoholByVolume, addedAt, liked, photo, catalogPhoto } = beer
  const { rating, taste, formats, favoriteFormat, awaitsPhoto } = beer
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
    photo,
    catalogPhoto,
    awaitsPhoto:
      awaitsPhoto && formats.every(({ format }) => photoOf({ name, format }) === undefined),
    rating: rating === null ? null : toRating(rating),
    taste: toTaste(taste),
    formats: [firstFormat, ...otherFormats],
    favoriteFormat,
  }
}

export function favoriteFormatOf({ formats, favoriteFormat }: CollectedBeer): BeerFormat {
  const shown = formats.find(({ format }) => format === favoriteFormat) ?? formats[0]
  return shown.format
}

export const collectedByMember = (beers: readonly MemberBeer[]): readonly CollectedBeer[] =>
  beers.map(({ formats, ...beer }) =>
    toCollectedBeer({
      ...beer,
      liked: false,
      taste: UNKNOWN_TASTE,
      photo: null,
      awaitsPhoto: false,
      favoriteFormat: null,
      formats: formats.map((format) => ({ ...format, correctableCode: null })),
    }),
  )
