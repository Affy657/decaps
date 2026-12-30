import { useParams } from 'react-router'
import { MemberGate } from '@/features/friends/MemberGate'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { OneSeries } from './SeriesPage'

export function MemberOneSeriesPage() {
  const { username = '', seriesId } = useParams()
  const { memberSeries } = usePageTexts()
  return (
    <MemberGate>
      {({ data: member }) => {
        const name = member?.username ?? username
        return (
          <OneSeries
            seriesId={seriesId}
            member={{ username: name, crate: memberSeries.crate(name) }}
          />
        )
      }}
    </MemberGate>
  )
}
