import type { BeerSuggestion } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { SuggestedBeers } from './SuggestedBeer'
import styles from './Suggestions.module.css'
import { useSuggestions } from './useSuggestions'

type SuggestionsProps = {
  readonly typed: string
  readonly alcoholFree: boolean | null
  readonly code: Gtin
  readonly onChoose: (beer: BeerSuggestion) => void
}

export function Suggestions({ typed, alcoholFree, code, onChoose }: SuggestionsProps) {
  const { identify } = useTexts()
  const beers = useSuggestions(typed, alcoholFree, code)
  if (beers.length === 0) return null
  return (
    <section className={styles.suggestions} aria-label={identify.suggestions}>
      <p className={styles.title} aria-hidden="true">
        {identify.suggestions}
      </p>
      <SuggestedBeers beers={beers} onChoose={onChoose} />
    </section>
  )
}
