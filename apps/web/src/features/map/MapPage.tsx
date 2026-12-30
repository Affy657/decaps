import { X } from 'lucide-react'
import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useSearchParams } from 'react-router'
import { useCollectionQuery } from '@/features/collection/useCollection'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { MappedBrewery } from '@/shared/api/client'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { countryName } from '@/shared/i18n/countryName'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { BreweryMap } from './BreweryMap'
import { BreweryRows } from './BreweryRows'
import { CountryRows } from './CountryRows'
import {
  byCountry,
  countFound,
  findBreweries,
  foundCountries,
  isPlaced,
  type FoundBrewery,
} from './foundBreweries'
import { groupBreweries, groupOf, nameGroup, steadyScale, type Group } from './groups'
import { readSelection, readView, withSelection, withView, type Selection } from './mapAddress'
import styles from './MapPage.module.css'
import { startOf, viewOfCountry } from './startOfMap'
import { useMappedBreweries } from './useMappedBreweries'
import { useMapView } from './useMapView'
import { useSize } from './useSize'
import { ZoomButtons } from './ZoomButtons'

const MISSING_FRAMES = 3
const IN_PLACE = { replace: true, preventScrollReset: true }
const BACK_TO_THE_TOP = { ...IN_PLACE, preventScrollReset: false }

type PanelProps = {
  readonly heading: RefObject<HTMLHeadingElement | null>
  readonly title: string
  readonly count?: string
  readonly onClose?: () => void
  readonly children: ReactNode
}

function Panel({ heading, title, count, onClose, children }: PanelProps) {
  const { map } = useTexts()
  return (
    <div className={styles.over}>
      <FoamPanel>
        <section className={styles.panel}>
          <div className={styles.heading}>
            <div className={styles.titles} aria-live="polite">
              <h2 ref={heading} tabIndex={-1} className={styles.title}>
                {title}
              </h2>
              {count !== undefined && <span className={styles.count}>{count}</span>}
            </div>
            {onClose && <IconButton icon={X} ariaLabel={map.seeAll} onClick={onClose} />}
          </div>
          {children}
        </section>
      </FoamPanel>
    </div>
  )
}

function useNamedGroups(breweries: readonly FoundBrewery[], scale: number) {
  const texts = useTexts()
  const placed = useMemo(() => breweries.filter(isPlaced), [breweries])
  const groups = useMemo(() => groupBreweries(placed, scale), [placed, scale])
  const names = useMemo(() => {
    const nameOf = (group: Group) => {
      const named = nameGroup(group, placed)
      if (named.kind === 'country') return countryName(named.country, texts)
      if (named.kind === 'countries') return texts.map.countries(named.count)
      return named.kind === 'around' ? texts.map.around(named.name) : named.name
    }
    return new Map(groups.map((group) => [group, nameOf(group)]))
  }, [groups, placed, texts])
  return { groups, nameOf: (group: Group) => names.get(group) ?? '' }
}

function Explorer({ breweries }: { readonly breweries: readonly FoundBrewery[] }) {
  const texts = useTexts()
  const [address, setAddress] = useSearchParams()
  const selection = readSelection(address)
  const { ref: stage, size } = useSize()
  const map = useMapView({
    stage,
    size,
    startAt: (shown) => readView(address) ?? startOf(breweries, selection, shown),
    onRest: (view) => setAddress((current) => withView(current, view), IN_PLACE),
  })
  const { groups, nameOf } = useNamedGroups(breweries, steadyScale(map.view.scale))
  const countries = useMemo(() => byCountry(breweries), [breweries])
  const found = useMemo(() => foundCountries(breweries), [breweries])
  const outOf = (some: readonly FoundBrewery[]) => texts.map.outOf(countFound(some), some.length)
  const heading = useRef<HTMLHeadingElement>(null)
  const select = (chosen: Selection | null, view = map.view, options = IN_PLACE) =>
    setAddress((current) => withSelection(withView(current, view), chosen), options)
  const focusOnPanel = () => heading.current?.focus({ preventScroll: true })
  const chosenGroup = selection?.kind === 'brewery' ? groupOf(groups, selection.id) : undefined
  const chosenCountry =
    selection?.kind === 'country'
      ? countries.find(({ country }) => country === selection.id)
      : undefined
  const chosen = chosenGroup ?? chosenCountry
  const chooseCountry = (country: string) => {
    const view = viewOfCountry(country, breweries, size) ?? map.view
    map.glideTo(view)
    select({ kind: 'country', id: country }, view, BACK_TO_THE_TOP)
    focusOnPanel()
  }
  const close = () => {
    select(null)
    focusOnPanel()
  }
  const chosenTitle = () => {
    if (chosenGroup !== undefined) return nameOf(chosenGroup)
    return chosenCountry === undefined ? '' : countryName(chosenCountry.country, texts)
  }
  return (
    <>
      <div className={styles.frame}>
        <div ref={stage} className={styles.stage} {...map.fingers}>
          <BreweryMap
            map={map}
            size={size}
            groups={groups}
            found={found}
            chosen={chosenGroup}
            labelOf={(group) => texts.map.group(nameOf(group), outOf(group.breweries))}
            onChoose={(group) => select(group && { kind: 'brewery', id: group.id })}
          />
        </div>
        <ZoomButtons onZoom={map.zoomBy} />
      </div>
      {chosen === undefined ? (
        <Panel heading={heading} title={texts.map.found(countFound(breweries), breweries.length)}>
          <CountryRows countries={countries} onChoose={chooseCountry} />
        </Panel>
      ) : (
        <Panel
          heading={heading}
          title={chosenTitle()}
          count={outOf(chosen.breweries)}
          onClose={close}
        >
          <BreweryRows key={`${selection?.kind} ${selection?.id}`} breweries={chosen.breweries} />
        </Panel>
      )}
    </>
  )
}

type LoadedMapProps = {
  readonly breweries: readonly MappedBrewery[]
  readonly collection: readonly CollectedBeer[]
}

function LoadedMap({ breweries, collection }: LoadedMapProps) {
  const { map } = useTexts()
  const found = useMemo(() => findBreweries(breweries, collection), [breweries, collection])
  if (found.length === 0) {
    return (
      <EmptyPanel
        picture={<GhostFrames count={MISSING_FRAMES} />}
        title={map.emptyTitle}
        text={map.emptyText}
      />
    )
  }
  return <Explorer breweries={found} />
}

export function MapPage() {
  const { common, map } = useTexts()
  const collection = useCollectionQuery()
  const loading = <Spinner size="lg" ariaLabel={common.loading} />
  return (
    <Screen
      title={map.title}
      info={{ ariaLabel: common.about(map.title), text: map.info }}
      onBack={useGoBack(PATHS.series)}
      aboveBar
    >
      <Loaded query={useMappedBreweries()} loading={loading}>
        {(breweries) => (
          <Loaded query={collection} loading={loading}>
            {({ beers }) => <LoadedMap breweries={breweries} collection={beers} />}
          </Loaded>
        )}
      </Loaded>
    </Screen>
  )
}
