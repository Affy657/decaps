import type { BeerFormat } from '@/shared/domain/format'

const PHOTO_URLS = import.meta.glob<string>('./sample-photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const COMBINING_MARKS = /\p{Mn}/gu

export function photoOf(name: string, format: BeerFormat): string | undefined {
  const slug = name.normalize('NFD').replaceAll(COMBINING_MARKS, '').toLowerCase()
  return PHOTO_URLS[`./sample-photos/${slug.replaceAll(' ', '-')}-${format}.webp`]
}
