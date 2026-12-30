import { Map } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { SearchButton } from '@/features/collection/SearchButton'
import { ToolSearch } from '@/features/collection/ToolSearch'
import { useSearchToggle } from '@/features/collection/useSearchToggle'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Screen } from '@/features/friends/Screen'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { matchesSearch } from '@/shared/matchesSearch'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { PATHS } from '@/shared/paths'
import { ResultCount } from '@/shared/ResultCount'
import { useAddressedSearch } from '@/shared/useAddressedSearch'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BreweriesPage.module.css'
import { BreweryTile } from './BreweryTile'
import { isFound, type FoundBrewery } from './foundBreweries'
import { GhostBreweries } from './GhostBreweries'
import { LoadedBreweries } from './LoadedBreweries'
import { useMappedBreweries } from './useMappedBreweries'

const MISSING_FRAMES = 3
const NO_NAMES: readonly string[] = []

type SectionProps = {
  readonly title: string
  readonly breweries: readonly FoundBrewery[]
  readonly startsAt: number
}

function Section({ title, breweries, startsAt }: SectionProps) {
  if (breweries.length === 0) return null
  return (
    <section>
      <h2 className={styles.title}>{title}</h2>
      <ul className={styles.breweries} aria-label={title}>
        {breweries.map((brewery, place) => (
          <NearbyItem key={brewery.id} name={`brewery-${brewery.id}`} place={startsAt + place}>
            <BreweryTile brewery={brewery} />
          </NearbyItem>
        ))}
      </ul>
    </section>
  )
}

type WallProps = {
  readonly breweries: readonly FoundBrewery[]
  readonly search: string
}

function Wall({ breweries, search }: WallProps) {
  const { breweries: texts } = usePageTexts()
  const matches = matchesSearch(search)
  const shown = breweries.filter(({ name }) => matches(name))
  const found = shown.filter(isFound)
  const toFind = shown.filter((brewery) => !isFound(brewery))
  return (
    <>
      <ResultCount count={search === '' ? null : shown.length} nothing={texts.nothing} />
      {shown.length === 0 && <p className={styles.nothing}>{texts.nothing}</p>}
      <div className={styles.wall}>
        <Section title={texts.found} breweries={found} startsAt={0} />
        <Section title={texts.toFind} breweries={toFind} startsAt={found.length} />
      </div>
    </>
  )
}

export function BreweriesPage() {
  const { breweries, map } = useTexts()
  const { breweries: texts } = usePageTexts()
  const navigate = useNavigate()
  const names = useMappedBreweries().data?.map(({ name }) => name) ?? NO_NAMES
  const [search, setSearch] = useAddressedSearch()
  const [isSearching, setIsSearching] = useState(search !== '')
  const toggle = useSearchToggle(isSearching ? search : null, (text) => {
    setIsSearching(text !== null)
    setSearch(text ?? '')
  })
  return (
    <Screen
      title={breweries.title}
      onBack={useGoBack(PATHS.series)}
      aboveBar
      aside={
        <>
          <IconButton
            icon={Map}
            ariaLabel={map.ofBreweries}
            variant="highlighted"
            onClick={() => void navigate(PATHS.map)}
          />
          <SearchButton label={texts.search} search={toggle} variant="highlighted" />
        </>
      }
    >
      <ToolSearch label={texts.search} names={names} search={toggle} />
      <LoadedBreweries loading={<GhostBreweries />}>
        {(known) =>
          known.length === 0 ? (
            <EmptyPanel
              picture={<GhostFrames count={MISSING_FRAMES} />}
              title={texts.emptyTitle}
              text={texts.emptyText}
            />
          ) : (
            <Wall breweries={known} search={search} />
          )
        }
      </LoadedBreweries>
    </Screen>
  )
}
