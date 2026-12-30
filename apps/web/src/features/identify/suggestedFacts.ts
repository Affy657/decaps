import { factsOf } from '@/features/beers/beerFacts'
import type { BeerSuggestion } from '@/shared/api/client'
import type { Texts } from '@/shared/i18n/texts'

export const suggestedFacts = (beer: BeerSuggestion, texts: Texts): string =>
  beer.isToFind && beer.alcoholFree
    ? texts.identify.alcoholFree
    : factsOf({ ...beer, style: null }, texts)
