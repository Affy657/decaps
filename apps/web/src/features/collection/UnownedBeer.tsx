import { ScanBarcode } from 'lucide-react'
import { Link } from 'react-router'
import { factsOf } from '@/features/beers/beerFacts'
import { TasteBars } from '@/features/beers/TasteBars'
import type { CatalogBeer } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './BeerDetails.module.css'
import { BeerStage } from './BeerStage'
import { Formats } from './Formats'
import { FriendsWithBeer } from './FriendsWithBeer'

export function UnownedBeer({ beer }: { readonly beer: CatalogBeer }) {
  const texts = useTexts()
  const { name, friends, tasteProfile } = beer
  const formats = [...new Set(friends.flatMap((friend) => friend.formats))].map((format) => ({
    format,
  }))
  return (
    <main className={styles.page}>
      <BeerStage beer={beer} formats={formats} />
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
          {tasteProfile !== null && <TasteBars profile={tasteProfile} />}
          <FriendsWithBeer title={texts.beerPage.atFriends} friends={friends} />
          <Formats title={texts.beerPage.friendsFormats} beer={beer} formats={formats} />
        </div>
      </div>
    </main>
  )
}
