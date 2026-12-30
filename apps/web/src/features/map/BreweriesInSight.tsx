import { useMemo } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { MappedBrewery } from '@/shared/api/client'
import styles from './BreweriesInSight.module.css'
import { findBreweries, foundCountries, isPlaced } from './foundBreweries'
import { GroupMark } from './GroupMark'
import { groupBreweries, steadyScale } from './groups'
import { groupsInSight } from './groupsInSight'
import { Land } from './Land'
import { startOf } from './startOfMap'
import { useSize } from './useSize'

type BreweriesInSightProps = {
  readonly breweries: readonly MappedBrewery[]
  readonly collection: readonly CollectedBeer[]
}

export function BreweriesInSight({ breweries, collection }: BreweriesInSightProps) {
  const { ref, size } = useSize()
  const known = useMemo(() => findBreweries(breweries, collection), [breweries, collection])
  const found = useMemo(() => foundCountries(known), [known])
  const view = useMemo(() => startOf(known, null, size), [known, size])
  const groups = useMemo(
    () => groupBreweries(known.filter(isPlaced), steadyScale(view.scale)),
    [known, view],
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
