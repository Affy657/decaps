export type Coordinates = {
  readonly latitude: number
  readonly longitude: number
}

export type MapPoint = {
  readonly x: number
  readonly y: number
}

export const MAP_WIDTH = 40_000

const FARTHEST_LATITUDE = 84
const FULL_TURN = 360
const HALF_TURN = 180

export function toMap({ latitude, longitude }: Coordinates): MapPoint {
  const shown = Math.max(-FARTHEST_LATITUDE, Math.min(FARTHEST_LATITUDE, latitude))
  const angle = (shown * Math.PI) / HALF_TURN
  const height = Math.asinh(Math.tan(angle)) / (2 * Math.PI)
  return {
    x: ((longitude + HALF_TURN) / FULL_TURN) * MAP_WIDTH,
    y: (1 / 2 - height) * MAP_WIDTH,
  }
}
