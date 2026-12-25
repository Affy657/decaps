import { factsOf } from '@/features/beers/beerFacts'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './OutcomeScreen.module.css'

export function BeerWords({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  return (
    <>
      <h2 className={styles.name} style={fittingWords(beer.name)}>
        {beer.name}
      </h2>
      <p>{factsOf(beer, texts)}</p>
    </>
  )
}
