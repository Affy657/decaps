import type { BeerSuggestion } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Suggestions.module.css'
import { useSuggestions } from './useSuggestions'

type SuggestionsProps = {
  readonly typed: string
  readonly onChoose: (beer: BeerSuggestion) => void
}

export function Suggestions({ typed, onChoose }: SuggestionsProps) {
  const { beer, identify } = useTexts()
  const beers = useSuggestions(typed)
  if (beers.length === 0) return null
  return (
    <section className={styles.suggestions} aria-label={identify.suggestions}>
      <p className={styles.title} aria-hidden="true">
        {identify.suggestions}
      </p>
      <ul className={styles.list}>
        {beers.map((suggestion) => (
          <li key={suggestion.id}>
            <button type="button" className={styles.choice} onClick={() => onChoose(suggestion)}>
              <span>{suggestion.name}</span>{' '}
              {suggestion.color !== null && (
                <span className={styles.color}>{beer.colors[suggestion.color]}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
