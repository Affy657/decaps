import { clsx } from 'clsx'
import { ScanBarcode } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { TasteBars } from '@/features/beers/TasteBars'
import type { CatalogBeer } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BeerMenu } from './BeerMenu'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import rowStyles from './CardRow.module.css'
import { EveryMember } from './EveryMember'
import { FriendsWithBeer } from './FriendsWithBeer'
import { SentByFriends } from './SentByFriends'
import { ShareBeer } from './ShareBeer'
import { formatsOfFriends } from './shownFormats'
import styles from './UnownedBeer.module.css'

function ShareMenu({ beer }: { readonly beer: CatalogBeer }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <BeerMenu
      open={isOpen}
      title={beer.name}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
    >
      <ShareBeer beer={beer} />
    </BeerMenu>
  )
}

export function UnownedBeer({ beer }: { readonly beer: CatalogBeer }) {
  const { beerPage, sending } = useTexts()
  const { friends, tasteProfile } = beer
  return (
    <BeerPanel
      beer={beer}
      stage={
        <BeerStage
          beer={beer}
          formats={formatsOfFriends(friends)}
          formatsTitle={beerPage.friendsFormats}
        >
          {beer.isChecked && <ShareMenu beer={beer} />}
        </BeerStage>
      }
    >
      <SentByFriends sentBy={beer.sentBy} title={sending.sentBy} />
      <Link className={clsx(rowStyles.row, styles.scan)} to={PATHS.scan}>
        <Cap>
          <ScanBarcode className={styles.icon} aria-hidden="true" />
        </Cap>
        <span>
          <strong className={styles.title}>{beerPage.notYours}</strong>
          {beerPage.scanToRate}
        </span>
      </Link>
      <FriendsWithBeer title={beerPage.atFriends} friends={friends} />
      <EveryMember totals={beer.totals} />
      {tasteProfile !== null && <TasteBars profile={tasteProfile} />}
    </BeerPanel>
  )
}
