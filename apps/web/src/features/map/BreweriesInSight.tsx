import { useMemo } from 'react'
import type { FoundBrewery } from '@/features/breweries/foundBreweries'
import styles from './BreweriesInSight.module.css'
import { GroupMark } from './GroupMark'
import { groupBreweries, steadyScale } from './groups'
import { groupsInSight } from './groupsInSight'
import { Land } from './Land'
import { foundCountries, placeBreweries } from './placedBreweries'
import { startOf } from './startOfMap'
import { useSize } from './useSize'

type BreweriesInSightProps = {
  readonly breweries: readonly FoundBrewery[]
}

export function BreweriesInSight({ breweries }: BreweriesInSightProps) {
  const { ref, size } = useSize()
  const found = useMemo(() => foundCountries(breweries), [breweries])
  const view = useMemo(() => startOf(breweries, null, size), [breweries, size])
  const groups = useMemo(
    () => groupBreweries(placeBreweries(breweries), steadyScale(view.scale)),
    [breweries, view],
  )
  return (
    <div ref={ref} className={styles.sight} aria-hidden="true">
      <Land drawn={view} size={size} found={found} />
      {groupsInSight(groups, { view, size }).map(({ group, place }) => (
        <GroupMark key={group.id} group={group} place={place} />
      ))}
    </div>
  )
}
