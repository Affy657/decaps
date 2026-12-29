const FRESH_MS = 30_000

let lastChangeAt = 0

export function noteChange(): void {
  lastChangeAt = Date.now()
}

type Reading = { readonly state: { readonly dataUpdatedAt: number } }

export const freshness = ({ state }: Reading): number =>
  state.dataUpdatedAt <= lastChangeAt ? 0 : FRESH_MS
