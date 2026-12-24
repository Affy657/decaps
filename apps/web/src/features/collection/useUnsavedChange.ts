import { useAttempts, useChangeCollection, type Attempt, type Change } from './collectionChanges'

const isBeingSent = ({ status, isPaused }: Attempt) => status === 'pending' && !isPaused

function isUnsaved({ status, change }: Attempt, isOneBeingSent: boolean): boolean {
  if (status === 'error') return true
  return status === 'pending' && (change.isRepeated || !isOneBeingSent)
}

const isWholeRemoval = (change: Change) =>
  change.part === 'removed' && change.value && change.format === null

const isSameSubject = (one: Change, other: Change) =>
  one.beer.id === other.beer.id &&
  one.part === other.part &&
  (one.part === 'removed' ? one.format : null) === (other.part === 'removed' ? other.format : null)

const replaces = (later: Change, earlier: Change) =>
  isSameSubject(later, earlier) || (later.beer.id === earlier.beer.id && isWholeRemoval(later))

const isStillWanted = ({ change }: Attempt, index: number, attempts: readonly Attempt[]) =>
  !attempts.slice(index + 1).some((later) => replaces(later.change, change))

export function useUnsavedChange() {
  const changeCollection = useChangeCollection()
  const attempts = useAttempts()
  const isOneBeingSent = attempts.some(isBeingSent)
  const unsaved = attempts
    .filter(isStillWanted)
    .find((attempt) => isUnsaved(attempt, isOneBeingSent))
  if (unsaved === undefined) return null
  const { status, change } = unsaved
  return {
    change,
    isSaving: status === 'pending',
    saveAgain: () => changeCollection({ ...change, isRepeated: true }),
  }
}
