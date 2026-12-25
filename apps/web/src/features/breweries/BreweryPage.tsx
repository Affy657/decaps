import { CalendarDays, MapPin } from 'lucide-react'
import { useParams } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { BeerCard } from '@/features/collection/BeerCard'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { Brewery } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { focusOnMount } from '@/shared/focusOnMount'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BreweryPage.module.css'
import { IconLabel } from './IconLabel'
import { StoryCard } from './StoryCard'
import { useBrewery } from './useBrewery'

const GHOSTS = 3

function Origin({ brewery }: { readonly brewery: Brewery }) {
  const texts = useTexts()
  const { city, country, foundedIn } = brewery
  const inCountry = countryName(country, texts)
  return (
    <ul className={styles.origin}>
      <li>
        <IconLabel icon={MapPin}>
          {city === null ? inCountry : texts.brewery.place(city, inCountry)}
        </IconLabel>
      </li>
      {foundedIn !== null && (
        <li>
          <IconLabel icon={CalendarDays}>{texts.brewery.since(foundedIn)}</IconLabel>
        </li>
      )}
    </ul>
  )
}

type MyBeersProps = {
  readonly mine: readonly CollectedBeer[]
  readonly total: number
}

function MyBeers({ mine, total }: MyBeersProps) {
  const { brewery, common } = useTexts()
  const count = brewery.outOf(mine.length, total)
  return (
    <section className={styles.beers}>
      <Card>
        <div className={styles.line}>
          <InfoBubble ariaLabel={common.about(brewery.yourBeers)} text={brewery.totalHint}>
            <h2 className={styles.title}>{brewery.yourBeers}</h2>
          </InfoBubble>
          <strong className={styles.count}>{count}</strong>
        </div>
        <ProgressBar
          ratio={mine.length / total}
          ariaLabel={brewery.yourBeers}
          ariaValueText={count}
        />
      </Card>
      {mine.length > 0 ? (
        <ul className={styles.tiles}>
          {mine.map((beer) => (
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
    </section>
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
                {known.beers.length > 0 && (
                  <MyBeers
                    mine={beers.filter(({ id }) => known.beers.includes(id))}
                    total={known.beers.length}
                  />
                )}
                <FoamPanel>
                  <Origin brewery={known} />
                  {known.story !== null && <StoryCard story={known.story} />}
                </FoamPanel>
              </>
            )}
          </Loaded>
        )}
      </Loaded>
    </Screen>
  )
}
