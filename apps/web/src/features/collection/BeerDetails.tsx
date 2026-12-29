import { Heart } from 'lucide-react'
import { TasteBars } from '@/features/beers/TasteBars'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerOrigin } from './BeerOrigin'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import type { CollectedBeer } from './collectedBeer'
import { CompletedBy } from './CompletedBy'
import { EveryMember } from './EveryMember'
import { formatPlacesOf } from './formatPlaces'
import { FriendsWithBeer } from './FriendsWithBeer'
import { MemoryNotice } from './MemoryNotice'
import { MissingInfo } from './MissingInfo'
import { Opinion } from './Opinion'
import { OwnCheers } from './OwnCheers'
import { OwnedBeerMenu } from './OwnedBeerMenu'
import { SendBeer } from './SendBeer'
import { collectedFormats, useFormatsOnStage } from './shownFormats'
import { useBeer } from './useBeer'
import { useOpinion } from './useOpinion'

export function BeerDetails({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { rating, liked, taste, rate, describe, toggleLike } = useOpinion(beer)
  const query = useBeer(beer.id)
  const { data: known } = query
  const onStage = useFormatsOnStage(collectedFormats(beer))
  return (
    <BeerPanel
      reader="owner"
      beer={beer}
      notice={known !== undefined && <MemoryNotice query={query} />}
      stage={
        <BeerStage
          beer={beer}
          onStage={onStage}
          formatsTitle={texts.beerPage.yourFormats}
          places={formatPlacesOf(beer)}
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
      <MissingInfo beer={beer} shownFormat={onStage.shown?.format} />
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
          <CompletedBy members={known.completedBy} />
        </>
      )}
    </BeerPanel>
  )
}
