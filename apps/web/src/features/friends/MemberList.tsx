import { Link } from 'react-router'
import type { MemberSummary } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { fittingWords } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { memberPath } from '@/shared/paths'
import { FollowButton } from './FollowButton'
import styles from './MemberList.module.css'

type MemberRowProps = {
  readonly member: MemberSummary
  readonly place: number
}

function MemberRow({ member, place }: MemberRowProps) {
  const texts = useTexts()
  const { username, beerCount } = member
  return (
    <NearbyItem name={username} place={place} className={styles.row}>
      <Link
        className={styles.member}
        to={memberPath(username)}
        aria-label={texts.friends.pile(username, beerCount)}
      >
        <MemberBadge member={member} />
        <span className={styles.words}>
          <span className={styles.name} style={fittingWords(username)}>
            {username}
          </span>
          <span className={styles.count}>{texts.collection.beers(beerCount)}</span>
        </span>
      </Link>
      <FollowButton member={member} place="row" />
    </NearbyItem>
  )
}

type MembersProps = {
  readonly members: readonly MemberSummary[]
}

export function MemberRows({ members }: MembersProps) {
  return (
    <ul className={styles.rows}>
      {members.map((member, place) => (
        <MemberRow key={member.username} member={member} place={place} />
      ))}
    </ul>
  )
}

export function MemberList({ members }: MembersProps) {
  return (
    <div className={styles.list}>
      <MemberRows members={members} />
    </div>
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
