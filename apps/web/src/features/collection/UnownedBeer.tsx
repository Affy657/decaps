import { ScanBarcode } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { withShownName } from '@/features/beers/shownName'
import type { CatalogBeer } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { AboutBeer } from './AboutBeer'
import { BeerMenu } from './BeerMenu'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import { CompletedBy } from './CompletedBy'
import { FormatsGuide } from './FormatsGuide'
import { OtherMembers } from './OtherMembers'
import { PanelLink } from './PanelLink'
import { SentByFriends } from './SentByFriends'
import { ShareBeer } from './ShareBeer'
import { formatsOfFriends, useFormatsOnStage } from './shownFormats'
import styles from './UnownedBeer.module.css'
import { WishButton } from './WishButton'

type NamedBeer = CatalogBeer & { readonly name: string }

function ShareMenu({ beer }: { readonly beer: NamedBeer }) {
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

export function UnownedBeer({ beer: known, notice }: UnownedBeerProps) {
  const texts = useTexts()
  const { beerPage, common, sending } = texts
  const beer = withShownName(known, texts)
  const { friends, tasteProfile } = beer
  const onStage = useFormatsOnStage(formatsOfFriends(friends))
  return (
    <BeerPanel
      notice={notice}
      stage={
        <BeerStage
          beer={beer}
          onStage={onStage}
          formatsTitle={beerPage.friendsFormats}
          formatsGuide={<FormatsGuide />}
          info={
            known.name === null
              ? { ariaLabel: common.about(beer.name.toLowerCase()), text: beerPage.unchecked }
              : undefined
          }
        >
          {beer.isChecked && <ShareMenu beer={beer} />}
        </BeerStage>
      }
    >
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
      <OtherMembers friends={friends} totals={beer.totals} />
      <AboutBeer
        beer={beer}
        reader="member"
        format={onStage.shown?.format}
        tasteProfile={tasteProfile}
        info={beer.info}
      />
      <CompletedBy members={beer.completedBy} />
    </BeerPanel>
  )
}
