import type { QueryCache } from '@tanstack/react-query'

const FRESH_MS = 30_000

let lastChangeAt = 0

export function noteChange(): void {
  lastChangeAt = Date.now()
}

type Reading = { readonly state: { readonly dataUpdatedAt: number } }

const startOfReadings = new WeakMap<Reading, number>()

export function noteReadings(queries: QueryCache): void {
  queries.subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'fetch') return
    startOfReadings.set(event.query, Date.now())
  })
}

export function freshness(reading: Reading): number {
  const endedAt = reading.state.dataUpdatedAt
  const startedAt = startOfReadings.get(reading) ?? endedAt
  return Math.min(startedAt, endedAt) <= lastChangeAt ? 0 : FRESH_MS
}
