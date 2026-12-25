import { factsOf, type DescribedBeer } from '@/features/beers/beerFacts'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerTitle.module.css'

export type TitledBeer = DescribedBeer & { readonly name: string }

export function BeerTitle({ beer }: { readonly beer: TitledBeer }) {
  const texts = useTexts()
  const { name, color } = beer
  const facts = factsOf(beer, texts)
  return (
    <>
      <h1 ref={focusOnMount} tabIndex={-1} className={styles.name} style={fittingWords(name)}>
        {name}
      </h1>
      {facts !== '' && (
        <p className={styles.facts}>
          {color !== null && (
            <i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />
          )}
          {facts}
        </p>
      )}
    </>
  )
}
