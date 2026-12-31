import { CalendarDays, MapPin } from 'lucide-react'
import { useParams } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { BeerCard } from '@/features/collection/BeerCard'
import { FoundBeers } from '@/features/collection/FoundBeers'
import { GhostFoundBeers } from '@/features/collection/GhostFoundBeers'
import { StoryCard } from '@/features/collection/StoryCard'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { Brewery } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { focusOnMount } from '@/shared/focusOnMount'
import { breweryPlace } from '@/shared/i18n/countryName'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import { useGoBack } from '@/shared/useGoBack'
import layoutStyles from '@/styles/layout.module.css'
import styles from './BreweryPage.module.css'
import { Coaster } from './Coaster'
import { GhostBrewery } from './GhostBrewery'
import { IconLabel } from './IconLabel'
import { useBrewery } from './useBrewery'

const GHOSTS = 3
const FOLDED_BEERS = 9

type IdentityProps = { readonly brewery: Omit<Brewery, 'beers' | 'story'> }

function Identity({ brewery }: IdentityProps) {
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
        <ul ref={listRef} className={layoutStyles.beerTiles}>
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

function GhostMyBeers({ total }: { readonly total: number }) {
  return (
    <Ghosts>
      <GhostFoundBeers count={Math.min(total, FOLDED_BEERS)} />
    </Ghosts>
  )
}

export function BreweryPage() {
  const texts = useTexts()
  const { breweryId = '' } = useParams()
  const goBack = useGoBack(PATHS.collection)
  const brewery = useBrewery(breweryId)
  const collection = useCollectionQuery()
  return (
    <Screen
      title={brewery.data?.name ?? texts.brewery.title}
      titleRef={focusOnMount}
      onBack={goBack}
    >
      <Loaded query={brewery} loading={<GhostBrewery />}>
        {({ beers: brewed, story, ...known }) => (
          <>
            <Identity brewery={known} />
            {brewed.length > 0 && (
              <Loaded query={collection} loading={<GhostMyBeers total={brewed.length} />}>
                {({ beers }) => (
                  <MyBeers
                    mine={beers.filter(({ id }) => brewed.includes(id))}
                    total={brewed.length}
                  />
                )}
              </Loaded>
            )}
            {story !== null && (
              <FoamPanel>
                <StoryCard story={story} />
              </FoamPanel>
            )}
          </>
        )}
      </Loaded>
    </Screen>
  )
}
