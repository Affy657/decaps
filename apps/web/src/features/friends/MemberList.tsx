import { Link } from 'react-router'
import type { MemberSummary } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { FollowButton } from './FollowButton'
import styles from './MemberList.module.css'
import { memberPath } from './memberPath'

function MemberRow({ member }: { readonly member: MemberSummary }) {
  const texts = useTexts()
  const { username, badgeColor, beerCount } = member
  return (
    <li className={styles.row}>
      <Link
        className={styles.member}
        to={memberPath(username)}
        aria-label={texts.friends.pile(username, beerCount)}
      >
        <Badge color={badgeColor}>{initialOf(username)}</Badge>
        <span className={styles.words}>
          <span className={styles.name}>{username}</span>
          <span className={styles.count}>{texts.collection.beers(beerCount)}</span>
        </span>
      </Link>
      <FollowButton member={member} place="row" />
    </li>
  )
}

export function MemberList({ members }: { readonly members: readonly MemberSummary[] }) {
  return (
    <ul className={styles.list}>
      {members.map((member) => (
        <MemberRow key={member.username} member={member} />
      ))}
    </ul>
  )
}

export function LoadingMembers() {
  const texts = useTexts()
  return (
    <div className={styles.loading}>
      <Spinner size="lg" ariaLabel={texts.common.loading} />
    </div>
  )
}
