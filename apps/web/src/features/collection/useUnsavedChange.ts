import {
  isSameSubject,
  isWholeRemoval,
  useAttempts,
  useChangeCollection,
  type Attempt,
} from './collectionChanges'

const isBeingSent = ({ status, isPaused }: Attempt) => status === 'pending' && !isPaused

function isUnsaved({ status, change }: Attempt, isOneBeingSent: boolean): boolean {
  if (status === 'error') return true
  return status === 'pending' && (change.isRepeated || !isOneBeingSent)
}

function isStillWanted({ change }: Attempt, index: number, attempts: readonly Attempt[]): boolean {
  const later = attempts.slice(index + 1).map((attempt) => attempt.change)
  const isReplaced = later.some((other) => isSameSubject(other, change))
  const lastOfBeer = later.findLast(
    (other) =>
      other.beer.id === change.beer.id && other.part === 'removed' && other.format === null,
  )
  return !isReplaced && (lastOfBeer === undefined || !isWholeRemoval(lastOfBeer))
}

export function useUnsavedAttempts(): readonly Attempt[] {
  const attempts = useAttempts()
  const isOneBeingSent = attempts.some(isBeingSent)
  return attempts.filter(isStillWanted).filter((attempt) => isUnsaved(attempt, isOneBeingSent))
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
