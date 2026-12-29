import { factsOf } from '@/features/beers/beerFacts'
import { EntryFrame } from '@/features/beers/EntryFrame'
import type { BeerSuggestion } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './SuggestedBeer.module.css'

export function SuggestedBeer({ beer }: { readonly beer: BeerSuggestion }) {
  const facts = factsOf({ ...beer, style: null }, useTexts())
  return (
    <span className={styles.beer}>
      <span className={styles.picture} aria-hidden="true">
        <EntryFrame beer={beer} />
      </span>
      <span className={styles.words}>
        <span className={styles.name}>{beer.name}</span>{' '}
        {facts !== '' && <span className={styles.facts}>{facts}</span>}
      </span>
    </span>
  )
}

type SuggestedBeersProps = {
  readonly beers: readonly BeerSuggestion[]
  readonly onChoose: (beer: BeerSuggestion) => void
}

export function SuggestedBeers({ beers, onChoose }: SuggestedBeersProps) {
  return (
    <ul className={styles.list}>
      {beers.map((beer) => (
        <li key={beer.id}>
          <button type="button" className={styles.choice} onClick={() => onChoose(beer)}>
            <SuggestedBeer beer={beer} />
          </button>
        </li>
      ))}
    </ul>
  )
}
