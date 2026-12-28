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

export function FollowButton({ member, place }: FollowButtonProps) {
  const { friends } = useTexts()
  const toggling = useToggleFollow(member)
  const { username, followed } = member
  const toggle = () =>
    toggling.mutate(undefined, { onSuccess: () => vibrate(followed ? 'tap' : 'success') })
  const isShort = followed && place === 'row'
  return (
    <>
      <div className={isShort ? styles.followed : styles[place]}>
        <Button
          fullWidth
          variant={followed ? 'secondary' : 'primary'}
          loading={toggling.isPending}
          aria-label={followed ? friends.unfollowMember(username) : friends.followMember(username)}
          onClick={toggle}
        >
          {isShort && <UserCheck className={styles.icon} aria-hidden="true" />}
          {!isShort && (followed ? friends.unfollow : friends.follow)}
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
