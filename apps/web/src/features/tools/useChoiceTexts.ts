import { formatInSentence, formatName } from '@/features/collection/formatName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Drink } from '@/shared/domain/alcohol'
import type { BeerChoice } from './drink'

export function useChoiceTexts() {
  const texts = useTexts()
  const { bloodAlcohol, calculators } = usePageTexts()
  const withStrength = (text: string, { alcoholByVolume }: BeerChoice['beer']) =>
    alcoholByVolume === null
      ? text
      : calculators.withDetail(text, texts.beer.alcohol(alcoholByVolume))
  const typedFactsOf = ({ centiliters, alcoholByVolume }: Drink) =>
    calculators.withDetail(texts.beer.volume(centiliters), texts.beer.alcohol(alcoholByVolume))
  return {
    typedName: bloodAlcohol.unnamed,
    typedFactsOf,
    typedSentenceOf: (drink: Drink) =>
      calculators.withDetail(bloodAlcohol.unnamed, typedFactsOf(drink)),
    factsOf: ({ beer, format }: BeerChoice) => withStrength(formatName(format, texts), beer),
    sentenceOf: ({ beer, format }: BeerChoice) =>
      withStrength(calculators.withDetail(beer.name, formatInSentence(format, texts)), beer),
  }
}
