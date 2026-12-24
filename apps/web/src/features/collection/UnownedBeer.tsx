import { ScanBarcode } from 'lucide-react'
import { Link } from 'react-router'
import { factsOf } from '@/features/beers/beerFacts'
import type { CatalogBeer } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './BeerDetails.module.css'
import { BeerStage } from './BeerStage'
import { FriendsWithBeer } from './FriendsWithBeer'

export function UnownedBeer({ beer }: { readonly beer: CatalogBeer }) {
  const texts = useTexts()
  const { name, friends } = beer
  const formats = new Set(friends.flatMap((friend) => friend.formats))
  return (
    <main className={styles.page}>
      <BeerStage beer={beer} formats={[...formats].map((format) => ({ format }))} />
      <div className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <h1 ref={focusOnMount} tabIndex={-1} className={styles.name} style={fittingWords(name)}>
            {name}
          </h1>
          <p className={styles.facts}>{factsOf(beer, texts)}</p>
          <Link className={styles.scan} to={PATHS.scan}>
            <Cap>
              <ScanBarcode className={styles.icon} aria-hidden="true" />
            </Cap>
            <span>
              <strong className={styles.scanTitle}>{texts.beerPage.notYours}</strong>
              {texts.beerPage.scanToRate}
            </span>
          </Link>
          <FriendsWithBeer title={texts.beerPage.atFriends} friends={friends} />
        </div>
      </div>
    </main>
  )
}
