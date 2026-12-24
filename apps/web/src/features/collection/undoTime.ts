import type { Change } from './collectionChanges'

const UNDO_TIME_MS = 6000

const endOfUndo = new WeakMap<Change, number>()

export function timeLeftToUndo(removal: Change): number {
  const now = Date.now()
  const end = endOfUndo.get(removal) ?? now + UNDO_TIME_MS
  endOfUndo.set(removal, end)
  return Math.max(0, end - now)
}
