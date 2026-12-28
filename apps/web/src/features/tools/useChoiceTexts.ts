import { formatInSentence, formatName } from '@/features/collection/formatName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import type { BeerChoice } from './drink'

export function useChoiceTexts() {
  const texts = useTexts()
  const { calculators } = usePageTexts()
  const withStrength = (text: string, { alcoholByVolume }: BeerChoice['beer']) =>
    alcoholByVolume === null
      ? text
      : calculators.withDetail(text, texts.beer.alcohol(alcoholByVolume))
  return {
    factsOf: ({ beer, format }: BeerChoice) => withStrength(formatName(format, texts), beer),
    sentenceOf: ({ beer, format }: BeerChoice) =>
      withStrength(calculators.withDetail(beer.name, formatInSentence(format, texts)), beer),
  }
}
