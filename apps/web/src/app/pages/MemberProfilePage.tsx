import { MemberPage } from '@/features/friends/MemberPage'
import { MemberSeriesFigure } from '@/features/series/SeriesFigure'

export function MemberProfilePage() {
  return <MemberPage seriesFigure={<MemberSeriesFigure />} />
}
