import { useState, type MouseEvent } from 'react'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BreweryMap.module.css'
import { GroupCap } from './GroupCap'
import type { Group } from './groups'
import { coversScreen } from './drawnScreens'
import { Land } from './Land'
import type { MapMoves } from './useMapView'
import { toScreen, type Size, type View } from './view'

const CAP_REACH = 40

function useDrawnLand(view: View, isMoving: boolean, size: Size): View {
  const [drawn, setDrawn] = useState(view)
  const isBlurred = !isMoving && drawn.scale !== view.scale
  if (!isBlurred && coversScreen(drawn, view, size)) return drawn
  setDrawn(view)
  return view
}

type BreweryMapProps = {
  readonly map: MapMoves
  readonly size: Size
  readonly groups: readonly Group[]
  readonly found: ReadonlySet<string>
  readonly chosen: Group | undefined
  readonly labelOf: (group: Group) => string
  readonly onChoose: (group: Group | null) => void
}

export function BreweryMap(props: BreweryMapProps) {
  const { map, size, groups, found, chosen, labelOf, onChoose } = props
  const { map: texts } = useTexts()
  const { view, isMoving } = map
  const drawn = useDrawnLand(view, isMoving, size)
  const land = toScreen(drawn, view, { width: 0, height: 0 })
  const shown = groups
    .map((group) => ({ group, place: toScreen(group, view, size) }))
    .filter(
      ({ place: { x, y } }) =>
        x > -CAP_REACH &&
        y > -CAP_REACH &&
        x < size.width + CAP_REACH &&
        y < size.height + CAP_REACH,
    )
  const choose = (group: Group, { detail: touches }: MouseEvent) => {
    if (touches > 0 && map.wasDragged()) return
    vibrate('tap')
    onChoose(group === chosen ? null : group)
  }
  return (
    <>
      <div
        className={styles.land}
        style={{
          transform: `translate(${land.x}px, ${land.y}px) scale(${view.scale / drawn.scale})`,
        }}
      >
        <Land drawn={drawn} size={size} found={found} />
      </div>
      <ul className={styles.groups} aria-label={texts.title}>
        {shown.map(({ group, place }) => (
          <li key={group.id}>
            <GroupCap
              group={group}
              place={place}
              label={labelOf(group)}
              isChosen={group === chosen}
              onChoose={(event) => choose(group, event)}
            />
          </li>
        ))}
      </ul>
    </>
  )
}
