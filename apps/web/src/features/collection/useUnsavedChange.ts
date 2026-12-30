import type { QueryClient } from '@tanstack/react-query'
import {
  hasLeftCollection,
  isSameSubject,
  isWholeRemoval,
  readAttempts,
  useAttempts,
  useChangeCollection,
  type Attempt,
  type Change,
} from './collectionChanges'

const isBeingSent = ({ status, isPaused }: Attempt) => status === 'pending' && !isPaused

function isUnsaved({ status, error, change }: Attempt, isOneBeingSent: boolean): boolean {
  if (status === 'error') return !hasLeftCollection(error)
  return status === 'pending' && (change.isRepeated || !isOneBeingSent)
}

function isStillWanted({ change }: Attempt, later: readonly Change[]): boolean {
  const isReplaced = later.some((other) => isSameSubject(other, change))
  const lastOfBeer = later.findLast(
    (other) =>
      other.beer.id === change.beer.id && other.part === 'removed' && other.format === null,
  )
  return !isReplaced && (lastOfBeer === undefined || !isWholeRemoval(lastOfBeer))
}

function findUnsaved(attempts: readonly Attempt[]): readonly Attempt[] {
  const changes = attempts.map(({ change }) => change)
  const isOneBeingSent = attempts.some((attempt) => isBeingSent(attempt))
  return attempts.filter(
    (attempt, index) =>
      isUnsaved(attempt, isOneBeingSent) && isStillWanted(attempt, changes.slice(index + 1)),
  )
}

export const useUnsavedAttempts = () => findUnsaved(useAttempts())

export function readAbandonedChanges(queryClient: QueryClient): ReadonlySet<unknown> {
  const attempts = readAttempts(queryClient)
  const unsaved = findUnsaved(attempts)
  const abandoned = attempts.filter(
    (attempt) => attempt.status === 'error' && !unsaved.includes(attempt),
  )
  return new Set(abandoned.map(({ change }) => change))
}

export function useUnsavedChange() {
  const changeCollection = useChangeCollection()
  const [unsaved] = useUnsavedAttempts()
  if (unsaved === undefined) return null
  const { status, change } = unsaved
  return {
    change,
    isSaving: status === 'pending',
    saveAgain: () => changeCollection({ ...change, isRepeated: true }),
  }
}
