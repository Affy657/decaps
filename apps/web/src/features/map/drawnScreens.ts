import type { Size, View } from './view'

export const DRAWN_SCREENS = 2

export function coversScreen(drawn: View, view: View, { width, height }: Size): boolean {
  const zoom = view.scale / drawn.scale
  const reach = (side: number) => (side * DRAWN_SCREENS * zoom) / 2 - side / 2
  return (
    Math.abs(view.x - drawn.x) * view.scale <= reach(width) &&
    Math.abs(view.y - drawn.y) * view.scale <= reach(height)
  )
}
