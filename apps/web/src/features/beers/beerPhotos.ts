import type { CatalogPhoto } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'

const PHOTO_URLS = import.meta.glob<string>('./sample-photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

type PhotographedBeer = { readonly name: string; readonly format: BeerFormat }

export type PicturedBeer = {
  readonly name: string
  readonly photo?: string | null
  readonly catalogPhoto: CatalogPhoto | null
}

const COMBINING_MARKS = /\p{Mn}/gu

function photoNameOf({ name, format }: PhotographedBeer): string {
  const slug = name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase()
  return `${slug.replaceAll(' ', '-')}-${format}`
}

export function photoOf(beer: PhotographedBeer): string | undefined {
  return PHOTO_URLS[`./sample-photos/${photoNameOf(beer)}.webp`]
}

export function cutOutOf(
  { name, catalogPhoto }: PicturedBeer,
  format: BeerFormat | null,
  size: keyof CatalogPhoto,
): string | undefined {
  return catalogPhoto?.[size] ?? (format === null ? undefined : photoOf({ name, format }))
}
