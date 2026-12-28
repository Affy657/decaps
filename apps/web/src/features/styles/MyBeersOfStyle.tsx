import { BeerCard } from '@/features/collection/BeerCard'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { sortBeers } from '@/features/collection/collectionOrder'
import { filteredCollectionPath } from '@/features/collection/collectionView'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import type { BeerStyle } from '@/shared/domain/beer'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { GuideSection } from './GuideSection'
import styles from './MyBeersOfStyle.module.css'

const MOST_SHOWN = 6

type MyBeersOfStyleProps = {
  readonly style: BeerStyle
  readonly beers: readonly CollectedBeer[]
}

export function MyBeersOfStyle({ style, beers }: MyBeersOfStyleProps) {
  const { collection } = useTexts()
  const { styleGuide } = usePageTexts()
  const mine = beers.filter((beer) => beer.style === style)
  if (mine.length === 0) {
    return (
      <GuideSection title={styleGuide.yourBeers}>
        <p>{styleGuide.none}</p>
      </GuideSection>
    )
  }
  return (
    <GuideSection title={styleGuide.yourBeers} aside={collection.beers(mine.length)}>
      <ul className={styles.latest}>
        {sortBeers(mine, 'newest')
          .slice(0, MOST_SHOWN)
          .map((beer) => (
            <li key={beer.id}>
              <BeerCard beer={beer} />
            </li>
          ))}
      </ul>
      <ButtonLink variant="secondary" to={filteredCollectionPath(style)}>
        {styleGuide.seeInCollection}
      </ButtonLink>
    </GuideSection>
  )
}
