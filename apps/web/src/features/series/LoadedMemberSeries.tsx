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
  const collection = useMemberCollection(username)
  return (
    <Loaded query={useSeries()} loading={loading}>
      {(series) => (
        <Loaded query={collection} loading={loading}>
          {(beers) =>
            children(
              series.filter((one) => fillSeries(one, beers).found > 0),
              beers,
            )
          }
        </Loaded>
      )}
    </Loaded>
  )
}
