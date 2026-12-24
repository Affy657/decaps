import {
  hasLeftCollection,
  isSameSubject,
  isWholeRemoval,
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

export function useUnsavedAttempts(): readonly Attempt[] {
  const attempts = useAttempts()
  const changes = attempts.map(({ change }) => change)
  const isOneBeingSent = attempts.some((attempt) => isBeingSent(attempt))
  return attempts.filter(
    (attempt, index) =>
      isUnsaved(attempt, isOneBeingSent) && isStillWanted(attempt, changes.slice(index + 1)),
  )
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
