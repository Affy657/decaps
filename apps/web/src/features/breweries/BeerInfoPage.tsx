import { useParams } from 'react-router'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { TasteBars } from '@/features/beers/TasteBars'
import { collectedFormats, formatsOfFriends } from '@/features/collection/shownFormats'
import { useBeer } from '@/features/collection/useBeer'
import { useCollection } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { CatalogBeer } from '@/shared/api/client'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { BeerFactList } from './BeerFactList'
import styles from './BeerInfoPage.module.css'
import { StoryCard } from './StoryCard'

function StandingBeer({ beer }: { readonly beer: CatalogBeer }) {
  const { collection } = useCollection()
  const owned = collection?.beers.find(({ id }) => id === beer.id)
  const [shown] = owned === undefined ? formatsOfFriends(beer.friends) : collectedFormats(owned)
  if (shown === undefined) return null
  return (
    <div className={styles.beer}>
      <OpenedBeer beer={beer.id}>
        <div className={styles.picture}>
          <BeerPicture beer={owned ?? beer} format={shown.format} />
        </div>
      </OpenedBeer>
    </div>
  )
}

function BeerInfo({ beer }: { readonly beer: CatalogBeer }) {
  const story = beer.info?.story ?? null
  return (
    <>
      <StandingBeer beer={beer} />
      <FoamPanel>
        <BeerFactList beer={beer} />
        {story !== null && <StoryCard story={story} />}
        {beer.tasteProfile !== null && <TasteBars profile={beer.tasteProfile} />}
      </FoamPanel>
    </>
  )
}

export function BeerInfoPage() {
  const { beerInfo, common } = useTexts()
  const { beerId = '' } = useParams()
  const goBack = useGoBack(beerPath(beerId))
  const beer = useBeer(beerId)
  return (
    <Screen title={beer.data?.name ?? beerInfo.title} titleRef={focusOnMount} onBack={goBack}>
      <Loaded query={beer} loading={<Spinner size="lg" ariaLabel={common.loading} />}>
        {(known) => <BeerInfo beer={known} />}
      </Loaded>
    </Screen>
  )
}
