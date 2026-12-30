import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { MemberSummary } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Card } from '@/shared/components/Card/Card'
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
  const { username, beerCount, followed } = member
  const [wasToFollow, setWasToFollow] = useState(!followed)
  if (!followed && !wasToFollow) setWasToFollow(true)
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
        {!wasToFollow && <ChevronRight className={styles.chevron} aria-hidden="true" />}
      </Link>
      {wasToFollow && <FollowButton member={member} place="row" />}
    </NearbyItem>
  )
}

export function MemberList({ members }: { readonly members: readonly MemberSummary[] }) {
  return (
    <div className={styles.list}>
      <Card className={styles.card}>
        <ul className={styles.rows}>
          {members.map((member, place) => (
            <MemberRow key={member.username} member={member} place={place} />
          ))}
        </ul>
      </Card>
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
