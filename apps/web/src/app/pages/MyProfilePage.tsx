import { PeopleCounts } from '@/features/friends/PeopleCounts'
import { ProfilePage } from '@/features/profile/ProfilePage'

export function MyProfilePage() {
  return (
    <ProfilePage>
      <PeopleCounts place="profile" />
    </ProfilePage>
  )
}
