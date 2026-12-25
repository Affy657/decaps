import { factsOf, type DescribedBeer } from '@/features/beers/beerFacts'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerTitle.module.css'
import { OwnedBeerFacts } from './OwnedBeerFacts'

export type TitledBeer = DescribedBeer & { readonly name: string }

function BeerFacts({ beer }: { readonly beer: DescribedBeer }) {
  const { color } = beer
  const facts = factsOf(beer, useTexts())
  if (facts === '') return null
  return (
    <p className={styles.facts}>
      {color !== null && (
        <i className={styles.color} style={{ '--beer-color': `var(--beer-${color})` }} />
      )}
      {facts}
    </p>
  )
}

export type BeerTitleProps = {
  readonly beer: TitledBeer
  readonly isOwned?: boolean | undefined
}

export function BeerTitle({ beer, isOwned = false }: BeerTitleProps) {
  const { name } = beer
  return (
    <>
      <h1 ref={focusOnMount} tabIndex={-1} className={styles.name} style={fittingWords(name)}>
        {name}
      </h1>
      {isOwned ? <OwnedBeerFacts beer={beer} /> : <BeerFacts beer={beer} />}
    </>
  )
}
