import { factsOf, type DescribedBeer } from '@/features/beers/beerFacts'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './OutcomeScreen.module.css'

type NamedBeer = DescribedBeer & { readonly name: string }

export function BeerWords({ beer }: { readonly beer: NamedBeer }) {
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
