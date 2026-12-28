type Point = { readonly x: number; readonly y: number }
type PlacedBubble = Point & { readonly size: number }

const FINGERTIP_PX = 24

export function nearestBubble(finger: Point, bubbles: readonly PlacedBubble[]): number | null {
  const distances = bubbles.map(({ x, y, size }) =>
    Math.max(0, Math.hypot(finger.x - x, finger.y - y) - size / 2),
  )
  const nearest = Math.min(...distances)
  return nearest <= FINGERTIP_PX ? distances.indexOf(nearest) : null
}
