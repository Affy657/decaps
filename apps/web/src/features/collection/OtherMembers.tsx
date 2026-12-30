import type { BeerTotals, FriendWithBeer } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { useId } from 'react'
import { EveryMember } from './EveryMember'
import { FriendsHeading, FriendsRow } from './FriendsWithBeer'
import styles from './OtherMembers.module.css'
import { OwnCheers } from './OwnCheers'
import { SeparatedCard } from './SeparatedCard'
import { isWorthCounting } from './worthCounting'

const NOBODY: readonly string[] = []

type OtherMembersProps = {
  readonly friendsTitle?: string
  readonly friends: readonly FriendWithBeer[]
  readonly cheers?: readonly string[]
  readonly totals: BeerTotals
}

export function OtherMembers({
  friendsTitle,
  friends,
  cheers = NOBODY,
  totals,
}: OtherMembersProps) {
  const id = useId()
  const { beerPage } = useTexts()
  const hasTotals = isWorthCounting(totals)
  if (friends.length === 0 && cheers.length === 0 && !hasTotals) return null
  const title =
    friends.length === 0 && hasTotals ? beerPage.everyMember : (friendsTitle ?? beerPage.atFriends)
  return (
    <section className={styles.section} aria-labelledby={id}>
      <FriendsHeading id={id} title={title} friends={friends} />
      <SeparatedCard>
        {friends.length > 0 && <FriendsRow titleId={id} friends={friends} />}
        <OwnCheers members={cheers} />
        <EveryMember totals={totals} />
      </SeparatedCard>
    </section>
  )
}
