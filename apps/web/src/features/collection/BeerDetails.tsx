import { Heart } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CatalogBeer } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { MemoryNotice } from '@/shared/page/MemoryNotice'
import { AboutBeer } from './AboutBeer'
import { BeerPanel } from './BeerPanel'
import { BeerStage } from './BeerStage'
import type { CollectedBeer } from './collectedBeer'
import { CompletedBy } from './CompletedBy'
import { formatPlacesOf, type FormatPlace } from './formatPlaces'
import { FormatsGuide } from './FormatsGuide'
import { MissingInfo } from './MissingInfo'
import { Opinion } from './Opinion'
import { OtherMembers } from './OtherMembers'
import { OwnedBeerMenu } from './OwnedBeerMenu'
import { PhotoToRetake } from './PhotoToRetake'
import { SendBeer } from './SendBeer'
import { collectedFormats, useFormatsOnStage } from './shownFormats'
import { useBeer } from './useBeer'
import { useCollection } from './useCollection'
import { useOpinion } from './useOpinion'

type AboutOwnedBeerProps = {
  readonly beer: CollectedBeer
  readonly known: CatalogBeer | undefined
  readonly format: BeerFormat | undefined
  readonly places: readonly FormatPlace[]
}

function AboutOwnedBeer({ beer, known, format, places }: AboutOwnedBeerProps) {
  return (
    <>
      <AboutBeer
        beer={beer}
        reader="owner"
        format={format}
        places={places}
        tasteProfile={known?.tasteProfile ?? null}
        info={known?.info ?? null}
      />
      <CompletedBy members={known?.completedBy ?? []} />
    </>
  )
}

function OnlyForFirstBeer({ children }: { readonly children: ReactNode }) {
  const { collection } = useCollection()
  return collection?.beers.length === 1 && children
}

type BeerDetailsProps = {
  readonly beer: CollectedBeer
  readonly withFirstBeer: ReactNode
}

export function BeerDetails({ beer, withFirstBeer }: BeerDetailsProps) {
  const texts = useTexts()
  const { rating, liked, taste, rate, describe, toggleLike } = useOpinion(beer)
  const query = useBeer(beer.id)
  const { data: known } = query
  const onStage = useFormatsOnStage(collectedFormats(beer))
  const format = onStage.shown?.format
  const places = formatPlacesOf(beer)
  const removeRating = rating === null ? undefined : () => rate(null)
  return (
    <BeerPanel
      notice={known !== undefined && <MemoryNotice query={query} />}
      stage={
        <BeerStage
          beer={beer}
          onStage={onStage}
          formatsTitle={texts.beerPage.yourFormats}
          formatsGuide={<FormatsGuide />}
          places={places}
          onPhoto={<PhotoToRetake beer={beer} format={format} />}
        >
          <IconButton
            icon={Heart}
            ariaLabel={texts.beer.like}
            variant="raised"
            pressed={liked}
            onClick={toggleLike}
          />
          <SendBeer beer={beer} isShareable={known?.isChecked === true} />
          <OwnedBeerMenu
            beer={beer}
            format={format}
            isShareable={known?.isChecked === true}
            onRemoveRating={removeRating}
          />
        </BeerStage>
      }
    >
      <Opinion rating={rating} onRate={rate} taste={taste} onDescribe={describe} />
      <OnlyForFirstBeer>{withFirstBeer}</OnlyForFirstBeer>
      <MissingInfo beer={beer} shownFormat={format} />
      {!query.isLoading && (
        <AboutOwnedBeer beer={beer} known={known} format={format} places={places} />
      )}
      {known !== undefined && (
        <OtherMembers
          {...(known.friends.length > 0 && {
            friendsTitle: texts.beerPage.friendsHaveIt(known.friends),
          })}
          friends={known.friends}
          cheers={known.cheers}
          totals={known.totals}
        />
      )}
    </BeerPanel>
  )
}
