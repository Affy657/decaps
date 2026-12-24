import type { ScannedBeer } from '@/shared/api/client'

const PHOTO_URLS = import.meta.glob<string>('./sample-photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const COMBINING_MARKS = /\p{Mn}/gu

function photoNameOf({ name, container }: Pick<ScannedBeer, 'name' | 'container'>): string {
  const slug = name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase()
  return `${slug.replaceAll(' ', '-')}-${container}`
}

export function photoOf(beer: Pick<ScannedBeer, 'name' | 'container'>): string | undefined {
  return PHOTO_URLS[`./sample-photos/${photoNameOf(beer)}.webp`]
}
