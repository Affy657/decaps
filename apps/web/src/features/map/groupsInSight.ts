import type { Group } from './groups'
import type { MapPoint } from './projection'
import { holds, toScreen, type Size, type View } from './view'

type PlacedGroup = {
  readonly group: Group
  readonly place: MapPoint
}

type Sight = {
  readonly view: View
  readonly size: Size
  readonly reach?: number
}

export function groupsInSight(
  groups: readonly Group[],
  { view, size, reach = 0 }: Sight,
): readonly PlacedGroup[] {
  const sight = {
    left: -reach,
    top: -reach,
    right: size.width + reach,
    bottom: size.height + reach,
  }
  return groups
    .map((group) => ({ group, place: toScreen(group, view, size) }))
    .filter(({ place }) => holds(sight, place))
}
