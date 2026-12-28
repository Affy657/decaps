type Point = { readonly x: number; readonly y: number }
type PlacedBubble = Point & { readonly size: number }

const FINGERTIP_PX = 24

export function nearestBubble<Placed extends PlacedBubble>(
  finger: Point,
  bubbles: readonly Placed[],
): Placed | null {
  const distanceTo = ({ x, y, size }: Placed) => Math.hypot(finger.x - x, finger.y - y) - size / 2
  const [nearest] = bubbles.toSorted((one, other) => distanceTo(one) - distanceTo(other))
  return nearest !== undefined && distanceTo(nearest) <= FINGERTIP_PX ? nearest : null
}
