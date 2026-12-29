import { FORMATS_BY_VOLUME, type BeerFormat } from '@/shared/domain/format'
import type { CollectedBeer } from './collectedBeer'

export type FormatPlace = {
  readonly format: BeerFormat
  readonly isOwned: boolean
}

export const ownedPlaces = (
  formats: readonly { readonly format: BeerFormat }[],
): readonly FormatPlace[] => formats.map(({ format }) => ({ format, isOwned: true }))

export function formatPlacesOf({ formats, knownFormats }: CollectedBeer): readonly FormatPlace[] {
  const owned = new Set(formats.map(({ format }) => format))
  const known = new Set([...knownFormats, ...owned])
  return FORMATS_BY_VOLUME.filter((format) => known.has(format)).map((format) => ({
    format,
    isOwned: owned.has(format),
  }))
}
