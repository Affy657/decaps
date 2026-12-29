import { ScanBarcode } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { TasteBars } from '@/features/beers/TasteBars'
import type { CatalogBeer } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BeerMenu } from './BeerMenu'
import { BeerOrigin } from './BeerOrigin'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import { EveryMember } from './EveryMember'
import { FriendsWithBeer } from './FriendsWithBeer'
import { PanelLink } from './PanelLink'
import { SentByFriends } from './SentByFriends'
import { ShareBeer } from './ShareBeer'
import { formatsOfFriends } from './shownFormats'
import styles from './UnownedBeer.module.css'
import { WishButton } from './WishButton'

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

type UnownedBeerProps = {
  readonly beer: CatalogBeer
  readonly notice: ReactNode
}

export function UnownedBeer({ beer, notice }: UnownedBeerProps) {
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
      <div className={styles.notice}>{notice}</div>
      <SentByFriends sentBy={beer.sentBy} title={sending.sentBy} />
      <WishButton beer={beer} />
      <div className={styles.scan}>
        <PanelLink
          to={PATHS.scan}
          icon={ScanBarcode}
          title={beerPage.notYours}
          detail={beerPage.scanToRate}
        />
      </div>
      <FriendsWithBeer title={beerPage.atFriends} friends={friends} />
      <EveryMember totals={beer.totals} />
      {tasteProfile !== null && <TasteBars profile={tasteProfile} />}
      <BeerOrigin info={beer.info} />
    </BeerPanel>
  )
}
