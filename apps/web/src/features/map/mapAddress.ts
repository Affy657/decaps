import type { View } from './view'

export type Selection =
  | { readonly kind: 'country'; readonly id: string }
  | { readonly kind: 'brewery'; readonly id: string }

const VIEW_KEY = 'view'
const KINDS = ['country', 'brewery'] as const
const SCALE_DECIMALS = 4
const WRITTEN_VIEW = /^(?<x>\d{1,5}),(?<y>\d{1,5}),(?<scale>[01]\.\d{1,4})$/

export function readSelection(address: URLSearchParams): Selection | null {
  for (const kind of KINDS) {
    const id = address.get(kind)
    if (id !== null) return { kind, id }
  }
  return null
}

export function readView(address: URLSearchParams): View | null {
  const written = WRITTEN_VIEW.exec(address.get(VIEW_KEY) ?? '')?.groups
  if (written === undefined) return null
  const [x, y, scale] = [Number(written.x), Number(written.y), Number(written.scale)]
  return scale > 0 ? { x, y, scale } : null
}

export function withSelection(
  address: URLSearchParams,
  selection: Selection | null,
): URLSearchParams {
  const changed = new URLSearchParams(address)
  for (const kind of KINDS) changed.delete(kind)
  if (selection !== null) changed.set(selection.kind, selection.id)
  return changed
}

export function withView(address: URLSearchParams, { x, y, scale }: View): URLSearchParams {
  const changed = new URLSearchParams(address)
  changed.set(VIEW_KEY, `${Math.round(x)},${Math.round(y)},${scale.toFixed(SCALE_DECIMALS)}`)
  return changed
}
