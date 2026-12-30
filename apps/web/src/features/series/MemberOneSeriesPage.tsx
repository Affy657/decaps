import { useParams } from 'react-router'
import { MemberGate } from '@/features/friends/MemberGate'
import { OneSeries } from './SeriesPage'

export function MemberOneSeriesPage() {
  const { username = '', seriesId } = useParams()
  return (
    <MemberGate>
      {({ data: member }) => (
        <OneSeries seriesId={seriesId} username={member?.username ?? username} />
      )}
    </MemberGate>
  )
}
