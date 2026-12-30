import { PeopleCounts } from '@/features/friends/PeopleCounts'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { MySeriesFigure } from '@/features/series/SeriesFigure'

export function MyProfilePage() {
  return <ProfilePage people={<PeopleCounts place="profile" />} seriesFigure={<MySeriesFigure />} />
}
