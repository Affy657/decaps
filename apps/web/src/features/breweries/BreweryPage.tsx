import { CalendarDays, MapPin } from 'lucide-react'
import { useParams } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { BeerCard } from '@/features/collection/BeerCard'
import { FoundBeers } from '@/features/collection/FoundBeers'
import { StoryCard } from '@/features/collection/StoryCard'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { Brewery } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { focusOnMount } from '@/shared/focusOnMount'
import { breweryPlace } from '@/shared/i18n/countryName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BreweryPage.module.css'
import { Coaster } from './Coaster'
import { IconLabel } from './IconLabel'
import { useBrewery } from './useBrewery'

const GHOSTS = 3
const FOLDED_BEERS = 9

function Identity({ brewery }: { readonly brewery: Brewery }) {
  const texts = useTexts()
  const page = usePageTexts()
  const { foundedIn } = brewery
  return (
    <div className={styles.identity}>
      <div className={styles.coaster}>
        <Coaster name={brewery.name} logo={brewery.logo} />
      </div>
      <ul className={styles.origin}>
        <li>
          <IconLabel icon={MapPin}>{breweryPlace(brewery, texts)}</IconLabel>
        </li>
        {foundedIn !== null && (
          <li>
            <IconLabel icon={CalendarDays}>{page.brewery.since(foundedIn)}</IconLabel>
          </li>
        )}
      </ul>
    </div>
  )
}

type MyBeersProps = {
  readonly mine: readonly CollectedBeer[]
  readonly total: number
}

function MyBeers({ mine, total }: MyBeersProps) {
  const { common } = useTexts()
  const { brewery } = usePageTexts()
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(mine, FOLDED_BEERS)
  return (
    <FoundBeers
      heading={brewery.yourBeers}
      info={brewery.totalHint}
      count={brewery.outOf(mine.length, total)}
      ratio={mine.length / total}
    >
      {mine.length > 0 ? (
        <ul ref={listRef} className={styles.tiles}>
          {shown.map((beer) => (
            <li key={beer.id}>
              <BeerCard beer={beer} />
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className={styles.none}>{brewery.noneYet}</p>
          <GhostFrames count={GHOSTS} />
        </>
      )}
      {hiddenCount > 0 && (
        <Button variant="ghost" onClick={unfold}>
          {common.more(hiddenCount)}
        </Button>
      )}
    </FoundBeers>
  )
}

export function BreweryPage() {
  const texts = useTexts()
  const { breweryId = '' } = useParams()
  const goBack = useGoBack(PATHS.collection)
  const brewery = useBrewery(breweryId)
  const collection = useCollectionQuery()
  const loading = <Spinner size="lg" ariaLabel={texts.common.loading} />
  return (
    <Screen
      title={brewery.data?.name ?? texts.brewery.title}
      titleRef={focusOnMount}
      onBack={goBack}
    >
      <Loaded query={brewery} loading={loading}>
        {(known) => (
          <Loaded query={collection} loading={loading}>
            {({ beers }) => (
              <>
                <Identity brewery={known} />
                {known.beers.length > 0 && (
                  <MyBeers
                    mine={beers.filter(({ id }) => known.beers.includes(id))}
                    total={known.beers.length}
                  />
                )}
                {known.story !== null && (
                  <FoamPanel>
                    <StoryCard story={known.story} />
                  </FoamPanel>
                )}
              </>
            )}
          </Loaded>
        )}
      </Loaded>
    </Screen>
  )
}
