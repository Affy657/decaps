import type { ExperienceGains, FirstTimes, OwnedBeer, Progress } from '@/shared/api/client'
import { toRating, type Rating } from '@/shared/domain/rating'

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
  >
> & {
  readonly rating: Rating | null
  readonly formats: readonly [CollectedFormat, ...CollectedFormat[]]
}

export type Collection = {
  readonly beers: readonly CollectedBeer[]
  readonly favorites: readonly string[]
  readonly progress: Progress
  readonly firstTimes: FirstTimes
  readonly experienceGains: ExperienceGains
}

type CollectedAnswer = Omit<OwnedBeer, 'brand' | 'variant'>

export function toCollectedBeer(beer: CollectedAnswer): CollectedBeer {
  const { id, name, color, style, alcoholByVolume, addedAt, liked, photo, catalogPhoto } = beer
  const { rating, formats } = beer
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
    rating: rating === null ? null : toRating(rating),
    formats: [firstFormat, ...otherFormats],
  }
}
