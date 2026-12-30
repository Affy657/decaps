import { useMemo } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Series } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { formatCrates, seriesCrate, type ShownCrate } from './crates'
import { fillSeries } from './filledSeries'
import { shelvesPath } from './useArrangement'

export function useCrates(
  series: readonly Series[],
  collection: readonly CollectedBeer[],
  username?: string,
): readonly ShownCrate[] {
  const { story } = useTexts()
  return useMemo(
    () => [
      ...series.map((one) =>
        seriesCrate(fillSeries(one, collection), story.tell(one.title), shelvesPath(username)),
      ),
      ...formatCrates(collection),
    ],
    [series, collection, username, story],
  )
}
