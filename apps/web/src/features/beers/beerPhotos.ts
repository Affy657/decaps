import type { CatalogPhoto, FormatPhoto, OwnPhoto } from '@/shared/api/client'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'

const PHOTO_URLS = import.meta.glob<string>('./sample-photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

type PhotographedBeer = { readonly name: string; readonly format: BeerFormat }

export type PicturedBeer = {
  readonly name: string
  readonly color: BeerColor | null
  readonly catalogPhoto: CatalogPhoto | null
  readonly catalogPhotos?: readonly FormatPhoto[]
  readonly ownPhotos?: readonly OwnPhoto[]
  readonly isToFind?: boolean
}

const COMBINING_MARKS = /\p{Mn}/gu

function photoNameOf({ name, format }: PhotographedBeer): string {
  const slug = name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase()
  return `${slug.replaceAll(' ', '-')}-${format}`
}

export function photoOf(beer: PhotographedBeer): string | undefined {
  return PHOTO_URLS[`./sample-photos/${photoNameOf(beer)}.webp`]
}

const photoOfFormat = <TPhoto extends { readonly format: BeerFormat }>(
  photos: readonly TPhoto[] | undefined,
  format: BeerFormat,
) => photos?.find((photo) => photo.format === format)

export function cutOutOf(
  { name, catalogPhoto, catalogPhotos }: Omit<PicturedBeer, 'color'>,
  format: BeerFormat | null,
  size: keyof CatalogPhoto,
): string | undefined {
  if (format === null) return catalogPhoto?.[size]
  const shown = catalogPhotos === undefined ? catalogPhoto : photoOfFormat(catalogPhotos, format)
  return shown?.[size] ?? photoOf({ name, format })
}

export function ownPhotoOf(
  { ownPhotos }: Pick<PicturedBeer, 'ownPhotos'>,
  format: BeerFormat | null,
): string | undefined {
  return format === null ? undefined : photoOfFormat(ownPhotos, format)?.address
}
