import { useMemo } from 'react'
import { Loaded } from '@/features/friends/Loaded'
import { useMemberCollection } from '@/features/friends/useFriends'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { useTexts } from '@/shared/i18n/useTexts'
import { fillSeries } from './filledSeries'
import type { LoadedSeriesProps } from './LoadedSeries'
import { useSeries } from './useSeries'

type LoadedMemberSeriesProps = LoadedSeriesProps & { readonly username: string }

export function LoadedMemberSeries({ username, children }: LoadedMemberSeriesProps) {
  const { common } = useTexts()
  const loading = <Spinner size="lg" ariaLabel={common.loading} />
  const all = useSeries()
  const collection = useMemberCollection(username)
  const started = useMemo(
    () => all.data?.filter((one) => fillSeries(one, collection.data ?? []).found > 0) ?? [],
    [all.data, collection.data],
  )
  return (
    <Loaded query={all} loading={loading}>
      {() => (
        <Loaded query={collection} loading={loading}>
          {(beers) => children(started, beers)}
        </Loaded>
      )}
    </Loaded>
  )
}
