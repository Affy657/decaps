import { beerInitials } from '@/features/beers/beerInitials'

const BETWEEN_WORDS = /[\s.,'’]+/
const SHARED_WORDS = new Set(
  'abbaye abbey abdij birrificio brasserie brasseries brauerei breweries brewers brewery brewing brouwerij browar cervecera cervecería cie co company pivovar'.split(
    ' ',
  ),
)

export function breweryInitials(name: string): string {
  const telling = name
    .split(BETWEEN_WORDS)
    .filter((word) => !SHARED_WORDS.has(word.toLowerCase()))
    .join(' ')
  return beerInitials(telling) || beerInitials(name)
}
