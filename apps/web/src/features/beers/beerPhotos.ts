import type { BeerFormat } from '@/shared/domain/format'

const PHOTO_URLS = import.meta.glob<string>('./sample-photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

type PhotographedBeer = { readonly name: string; readonly format: BeerFormat }

const COMBINING_MARKS = /\p{Mn}/gu

function photoNameOf({ name, format }: PhotographedBeer): string {
  const slug = name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase()
  return `${slug.replaceAll(' ', '-')}-${format}`
}

export function photoOf(beer: PhotographedBeer): string | undefined {
  return PHOTO_URLS[`./sample-photos/${photoNameOf(beer)}.webp`]
}
