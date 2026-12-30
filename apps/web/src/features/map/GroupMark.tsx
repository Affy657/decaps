import { clsx } from 'clsx'
import { countFound } from '@/features/breweries/foundBreweries'
import styles from './GroupCap.module.css'
import { GroupFace } from './GroupFace'
import type { Group } from './groups'
import type { MapPoint } from './projection'

type GroupMarkProps = {
  readonly group: Group
  readonly place: MapPoint
}

export function GroupMark({ group, place }: GroupMarkProps) {
  const found = countFound(group.breweries)
  return (
    <span
      className={clsx(styles.group, found === 0 && styles.unknown)}
      style={{ transform: `translate(${place.x}px, ${place.y}px)` }}
    >
      <GroupFace found={found} />
    </span>
  )
}
