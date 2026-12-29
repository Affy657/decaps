import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Extra, OwnedExtra } from '@/shared/api/client'
import { volumeOf } from '@/shared/domain/format'
import { toRating, type Rating } from '@/shared/domain/rating'
import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import type { Texts } from '@/shared/i18n/texts'

export type ExtraOpinion = { readonly rating: Rating | null; readonly liked: boolean }

export type CollectedExtra = ExtraOpinion & { readonly extra: Extra; readonly addedAt: string }

export const toCollectedExtra = ({ rating, ...owned }: OwnedExtra): CollectedExtra => ({
  ...owned,
  rating: rating === null ? null : toRating(rating),
})

const photosOf = ({ format, catalogPhoto }: Extra) =>
  catalogPhoto === null ? [] : [{ format, ...catalogPhoto }]

const ownPhotosOf = ({ format, ownPhoto }: Extra) =>
  ownPhoto === null ? [] : [{ format, address: ownPhoto }]

export const picturedExtra = (extra: Extra) => ({
  name: extra.name,
  catalogPhoto: extra.catalogPhoto,
  catalogPhotos: photosOf(extra),
  ownPhotos: ownPhotosOf(extra),
})

export const onShelf = ({ extra, addedAt, rating, liked }: CollectedExtra): CollectedBeer => ({
  id: extra.id,
  ...picturedExtra(extra),
  color: null,
  style: null,
  alcoholByVolume: null,
  missingPhotos: [],
  knownFormats: [extra.format],
  awaitedFields: [],
  favoriteFormat: null,
  taste: UNKNOWN_TASTE,
  formats: [{ format: extra.format, addedAt, correctableCode: null }],
  addedAt,
  rating,
  liked,
})

export const factsOfExtra = ({ family, format }: Extra, { beer, extras }: Texts) =>
  [extras.families[family], beer.volume(volumeOf(format))].join(', ')
