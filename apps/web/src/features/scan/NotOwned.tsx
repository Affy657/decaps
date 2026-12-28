import { FriendsWithBeer } from '@/features/collection/FriendsWithBeer'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { AddActions, type Addition } from './AddActions'
import { BeerWords } from './BeerWords'
import styles from './NotOwned.module.css'
import { OutcomeScreen } from './OutcomeScreen'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type NotOwnedProps = Addition & {
  readonly answer: AnswerTo<'notOwned'>
}

export function NotOwned({ answer, ...actions }: NotOwnedProps) {
  const { beerPage, notOwned } = useTexts()
  const { catalogBeer: beer, format } = answer
  return (
    <OutcomeScreen short title={notOwned.title} stage={<StagedBeer beer={beer} format={format} />}>
      <BeerWords beer={beer} />
      {beer.friends.length > 0 && (
        <Card className={styles.friends}>
          <FriendsWithBeer title={beerPage.atFriends} friends={beer.friends} />
        </Card>
      )}
      <AddActions beerId={beer.id} label={notOwned.taste} {...actions} />
    </OutcomeScreen>
  )
}
