import type { MapPoint } from './projection'
import { movedBy, onTheMap, zoomedAt, type Size, type View } from './view'

type Fingers = { readonly middle: MapPoint; readonly apart: number }

type Movement = {
  readonly from: readonly MapPoint[]
  readonly to: readonly MapPoint[]
}

function read(fingers: readonly MapPoint[]): Fingers | null {
  const [first, second = first] = fingers
  if (first === undefined || second === undefined) return null
  return {
    middle: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    apart: Math.hypot(first.x - second.x, first.y - second.y),
  }
}

export function followFingers(view: View, size: Size, { from, to }: Movement): View {
  const [before, after] = [read(from), read(to)]
  if (before === null || after === null) return view
  const moved = movedBy(view, after.middle.x - before.middle.x, after.middle.y - before.middle.y)
  const isPinching = before.apart > 0 && after.apart > 0
  return onTheMap(
    isPinching
      ? zoomedAt(moved, size, { factor: after.apart / before.apart, around: after.middle })
      : moved,
    size,
  )
}
