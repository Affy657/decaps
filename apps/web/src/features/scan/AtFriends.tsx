import { FriendsWithBeer } from '@/features/collection/FriendsWithBeer'
import { SentByFriends } from '@/features/collection/SentByFriends'
import type { FriendWithBeer, SentBy } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AtFriends.module.css'
import type { AdditionStep } from './beerAnswer'
import type { BeerToAdd } from './useScan'

const NO_FRIEND: readonly FriendWithBeer[] = []
const NOT_SENT: readonly SentBy[] = []

function sendersOf(answer: AdditionStep): readonly SentBy[] {
  if (answer.outcome === 'newBeer') return answer.sentBy
  return answer.outcome === 'notOwned' ? answer.catalogBeer.sentBy : NOT_SENT
}

type AtFriendsProps = {
  readonly answer: AdditionStep
  readonly beerToAdd: BeerToAdd | null
}

export function AtFriends({ answer, beerToAdd }: AtFriendsProps) {
  const { beerPage, sending } = useTexts()
  const friends = beerToAdd?.outcome === 'notOwned' ? beerToAdd.catalogBeer.friends : NO_FRIEND
  const sentBy = sendersOf(answer)
  if (friends.length === 0 && sentBy.length === 0) return null
  return (
    <Card className={styles.friends}>
      <FriendsWithBeer title={beerPage.atFriends} friends={friends} />
      <SentByFriends
        sentBy={sentBy}
        title={answer.outcome === 'newBeer' ? sending.hadSent : sending.sentBy}
        inCard
      />
    </Card>
  )
}
