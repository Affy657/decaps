import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useRef } from 'react'
import type { BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import type { CollectedBeer, Collection } from './collectedBeer'
import { COLLECTION_KEY } from './collectionCache'
import { useAttempts, useChangeCollection } from './collectionChanges'
import { useUnsavedAttempts } from './useUnsavedChange'

export function useRemoval() {
  const queryClient = useQueryClient()
  const changeCollection = useChangeCollection()
  return (beer: CollectedBeer, format: BeerFormat | null) => {
    const collection = queryClient.getQueryData<Collection>(COLLECTION_KEY)
    vibrate('removed')
    const levelBefore = collection?.progress.level ?? null
    changeCollection({ beer, format, levelBefore, part: 'removed', value: true, isRepeated: false })
  }
}

export function useRemovalOnLeave(beer: CollectedBeer) {
  const remove = useRemoval()
  const isLeavingRef = useRef(false)
  const removeOnceNextScreenReads = useEffectEvent(() => {
    if (isLeavingRef.current) queueMicrotask(() => remove(beer, null))
  })
  useEffect(() => () => removeOnceNextScreenReads(), [])
  return () => {
    isLeavingRef.current = true
  }
}

export function useLastRemoval() {
  const changeCollection = useChangeCollection()
  const unsaved = useUnsavedAttempts()
  const removals = useAttempts().flatMap(({ change, submittedAt }) =>
    change.part === 'removed' ? [{ removal: change, submittedAt }] : [],
  )
  const last = removals.at(-1)
  if (!last?.removal.value) return null
  const { removal, submittedAt } = last
  if (unsaved.some(({ change }) => change === removal)) return null
  return {
    removal,
    submittedAt,
    undo: () => changeCollection({ ...removal, value: false, isRepeated: false }),
  }
}
