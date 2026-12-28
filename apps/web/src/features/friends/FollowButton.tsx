import { UserCheck } from 'lucide-react'
import { Problem } from '@/features/account/Problem'
import type { MemberSummary } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FollowButton.module.css'
import { useToggleFollow } from './useFriends'

type FollowButtonProps = {
  readonly member: Pick<MemberSummary, 'username' | 'followed'>
  readonly place: 'row' | 'profile'
}

const VARIANTS = { toFollow: 'primary', followed: 'secondary', friend: 'ghost' } as const

function lookOf({ followed }: FollowButtonProps['member'], place: FollowButtonProps['place']) {
  if (!followed) return 'toFollow'
  return place === 'profile' ? 'friend' : 'followed'
}

export function FollowButton({ member, place }: FollowButtonProps) {
  const { friends } = useTexts()
  const toggling = useToggleFollow(member)
  const { username, followed } = member
  const toggle = () =>
    toggling.mutate(undefined, { onSuccess: () => vibrate(followed ? 'tap' : 'success') })
  const look = lookOf(member, place)
  const labels = {
    toFollow: friends.followMember(username),
    followed: friends.unfollowMember(username),
    friend: friends.unfollowFriend(username),
  }
  return (
    <>
      <div className={look === 'toFollow' ? styles[place] : styles[look]}>
        <Button
          fullWidth={look !== 'friend'}
          variant={VARIANTS[look]}
          loading={toggling.isPending}
          aria-label={labels[look]}
          onClick={toggle}
        >
          {followed && <UserCheck className={styles.icon} aria-hidden="true" />}
          {look === 'friend' && friends.followed}
          {look === 'toFollow' && friends.follow}
        </Button>
      </div>
      {toggling.error !== null && (
        <Card className={styles.problem}>
          <Problem error={toggling.error} />
        </Card>
      )}
    </>
  )
}
