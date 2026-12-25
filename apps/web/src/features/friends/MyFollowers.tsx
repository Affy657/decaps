import { SectionHeading } from '@/features/profile/SectionHeading'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { MemberRows } from './MemberList'
import { useFollowers } from './useFriends'
import { useOfferedFollowers } from './useOfferedFollowers'

export function MyFollowers() {
  const { friends } = useTexts()
  const { data: followers = [] } = useFollowers()
  const offered = useOfferedFollowers(followers)
  if (followers.length === 0) return null
  const title = friends.followers(followers.length)
  return (
    <section>
      <SectionHeading title={title}>
        <ButtonLink variant="ghost" to={PATHS.followers} ariaLabel={friends.seeAllOf(title)}>
          {friends.seeAll}
        </ButtonLink>
      </SectionHeading>
      {offered.length > 0 && <MemberRows members={offered} />}
    </section>
  )
}
