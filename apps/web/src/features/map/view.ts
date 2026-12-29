import { MAP_WIDTH, toMap, type MapPoint } from './projection'

export type Size = {
  readonly width: number
  readonly height: number
}

export type View = MapPoint & {
  readonly scale: number
}

export type Box = {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
}

const CLOSEST = 1
const FIT_MARGIN = 1.25
const CLOSEST_FIT = 0.4
const NORTH = toMap({ latitude: 78, longitude: 0 }).y
const SOUTH = toMap({ latitude: -56, longitude: 0 }).y

const NORTH_WEST_OF_HOME = toMap({ latitude: 53.6, longitude: -5.2 })
const SOUTH_EAST_OF_HOME = toMap({ latitude: 43.2, longitude: 9.6 })

export const HOME: Box = {
  left: NORTH_WEST_OF_HOME.x,
  top: NORTH_WEST_OF_HOME.y,
  right: SOUTH_EAST_OF_HOME.x,
  bottom: SOUTH_EAST_OF_HOME.y,
}

const between = (least: number, value: number, most: number) =>
  Math.max(least, Math.min(most, value))

type Span = readonly [start: number, end: number]

function centered(value: number, [start, end]: Span, shown: number): number {
  const half = shown / 2
  return end - start <= shown ? (start + end) / 2 : between(start + half, value, end - half)
}

export function onTheMap({ x, y, scale }: View, { width, height }: Size): View {
  const shown = between(width / MAP_WIDTH, scale, CLOSEST)
  return {
    x: centered(x, [0, MAP_WIDTH], width / shown),
    y: centered(y, [NORTH, SOUTH], height / shown),
    scale: shown,
  }
}

export function boxAround(points: readonly MapPoint[]): Box {
  const columns = points.map(({ x }) => x)
  const rows = points.map(({ y }) => y)
  return {
    left: Math.min(...columns),
    top: Math.min(...rows),
    right: Math.max(...columns),
    bottom: Math.max(...rows),
  }
}

export function fitting({ left, top, right, bottom }: Box, size: Size, margin = FIT_MARGIN): View {
  const scale = Math.min(
    size.width / ((right - left) * margin),
    size.height / ((bottom - top) * margin),
    CLOSEST_FIT,
  )
  return onTheMap({ x: (left + right) / 2, y: (top + bottom) / 2, scale }, size)
}

export const holds = ({ left, top, right, bottom }: Box, { x, y }: MapPoint) =>
  x >= left && x <= right && y >= top && y <= bottom

export const toScreen = ({ x, y }: MapPoint, view: View, { width, height }: Size): MapPoint => ({
  x: (x - view.x) * view.scale + width / 2,
  y: (y - view.y) * view.scale + height / 2,
})

export const movedBy = (view: View, right: number, down: number): View => ({
  ...view,
  x: view.x - right / view.scale,
  y: view.y - down / view.scale,
})

type Zoom = {
  readonly factor: number
  readonly around: MapPoint
}

export function zoomedAt(view: View, size: Size, { factor, around: { x, y } }: Zoom): View {
  const scale = between(size.width / MAP_WIDTH, view.scale * factor, CLOSEST)
  const [right, down] = [x - size.width / 2, y - size.height / 2]
  return {
    x: view.x + right / view.scale - right / scale,
    y: view.y + down / view.scale - down / scale,
    scale,
  }
}

export const onTheWay = (from: View, to: View, share: number): View => {
  const scale = from.scale * (to.scale / from.scale) ** share
  const travelled =
    from.scale === to.scale ? share : (1 / from.scale - 1 / scale) / (1 / from.scale - 1 / to.scale)
  return {
    x: from.x + (to.x - from.x) * travelled,
    y: from.y + (to.y - from.y) * travelled,
    scale,
  }
}
