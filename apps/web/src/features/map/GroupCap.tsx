import { clsx } from 'clsx'
import type { MouseEvent } from 'react'
import { countFound } from '@/features/breweries/foundBreweries'
import styles from './GroupCap.module.css'
import { GroupFace } from './GroupFace'
import type { Group } from './groups'
import type { MapPoint } from './projection'

type GroupCapProps = {
  readonly group: Group
  readonly place: MapPoint
  readonly label: string
  readonly isChosen: boolean
  readonly onChoose: (event: MouseEvent) => void
}

export function GroupCap({ group, place, label, isChosen, onChoose }: GroupCapProps) {
  const found = countFound(group.breweries)
  return (
    <button
      type="button"
      className={clsx(styles.group, found === 0 && styles.unknown, isChosen && styles.chosen)}
      style={{ transform: `translate(${place.x}px, ${place.y}px)` }}
      aria-label={label}
      aria-pressed={isChosen}
      onClick={onChoose}
    >
      <GroupFace found={found} />
    </button>
  )
}
