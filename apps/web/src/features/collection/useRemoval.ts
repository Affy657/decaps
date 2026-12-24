import type { BeerFormat } from '@/shared/domain/format'
import type { CollectedBeer } from './collectedBeer'
import { useAttempts, useChangeCollection } from './collectionChanges'
import { useUnsavedChange } from './useUnsavedChange'

export function useRemoval() {
  const changeCollection = useChangeCollection()
  return (beer: CollectedBeer, format: BeerFormat | null) =>
    changeCollection({ beer, format, part: 'removed', value: true, isRepeated: false })
}

export function useLastRemoval() {
  const changeCollection = useChangeCollection()
  const unsaved = useUnsavedChange()
  const removals = useAttempts().flatMap(({ change, submittedAt }) =>
    change.part === 'removed' ? [{ change, submittedAt }] : [],
  )
  const last = removals.at(-1)
  if (last === undefined || last.change === unsaved?.change || !last.change.value) return null
  const { change, submittedAt } = last
  return {
    beer: change.beer,
    format: change.format,
    submittedAt,
    undo: () => changeCollection({ ...change, value: false, isRepeated: false }),
  }
}
