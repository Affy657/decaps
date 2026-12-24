import type { Texts } from '@/shared/i18n/texts'
import type { CollectedBeer } from './collectedBeer'

export function beerLabel({ name, rating, liked, formats }: CollectedBeer, texts: Texts): string {
  return [
    name,
    rating === null ? null : texts.collection.rating(rating),
    liked ? texts.collection.liked : null,
    texts.collection.formats(formats.length),
  ]
    .filter((part) => part !== null)
    .join(', ')
}
