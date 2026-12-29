import { Heart } from 'lucide-react'
import { TasteBars } from '@/features/beers/TasteBars'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerDetails.module.css'
import { BeerOrigin } from './BeerOrigin'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import type { CollectedBeer } from './collectedBeer'
import { EveryMember } from './EveryMember'
import { FriendsWithBeer } from './FriendsWithBeer'
import { MemoryNotice } from './MemoryNotice'
import { MissingPhoto } from './MissingPhoto'
import { Opinion } from './Opinion'
import { OwnCheers } from './OwnCheers'
import { OwnedBeerMenu } from './OwnedBeerMenu'
import { SendBeer } from './SendBeer'
import { collectedFormats } from './shownFormats'
import { useBeer } from './useBeer'
import { useOpinion } from './useOpinion'

export function BeerDetails({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { rating, liked, taste, rate, describe, toggleLike } = useOpinion(beer)
  const query = useBeer(beer.id)
  const { data: known } = query
  return (
    <BeerPanel
      reader="owner"
      beer={beer}
      notice={known !== undefined && <MemoryNotice query={query} />}
      stage={
        <BeerStage
          beer={beer}
          formats={collectedFormats(beer)}
          formatsTitle={texts.beerPage.yourFormats}
        >
          <IconButton
            icon={Heart}
            ariaLabel={texts.beer.like}
            variant="raised"
            pressed={liked}
            onClick={toggleLike}
          />
          <SendBeer beer={beer} isShareable={known?.isChecked === true} />
          <OwnedBeerMenu beer={beer} isShareable={known?.isChecked === true} />
        </BeerStage>
      }
    >
      {beer.awaitsPhoto && (
        <div className={styles.photo}>
          <MissingPhoto beerId={beer.id} />
        </div>
      )}
      <Opinion rating={rating} onRate={rate} taste={taste} onDescribe={describe} />
      {known !== undefined && (
        <>
          <OwnCheers members={known.cheers} />
          <FriendsWithBeer
            title={texts.beerPage.friendsHaveIt(known.friends)}
            friends={known.friends}
          />
          <EveryMember totals={known.totals} />
          {known.tasteProfile !== null && <TasteBars profile={known.tasteProfile} />}
          <BeerOrigin info={known.info} />
        </>
      )}
    </BeerPanel>
  )
}
