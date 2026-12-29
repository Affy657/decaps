import { formatInSentence } from '@/features/collection/formatName'
import { FriendsWithBeer } from '@/features/collection/FriendsWithBeer'
import { SentByFriends } from '@/features/collection/SentByFriends'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import styles from './ToAdd.module.css'
import type { AnswerTo } from './useScan'

type Addition = {
  readonly isAdding: boolean
  readonly onAdd: () => void
  readonly onScanAgain: () => void
}

type AddActionsProps = Addition & {
  readonly beerId: string
  readonly label: string
}

function AddActions({ beerId, label, isAdding, onAdd, onScanAgain }: AddActionsProps) {
  return (
    <OutcomeActions
      beerId={beerId}
      isAdded={false}
      main={
        <Button fullWidth loading={isAdding} onClick={onAdd}>
          {label}
        </Button>
      }
      onScanAgain={onScanAgain}
    />
  )
}

type BeerToAddProps = Addition & { readonly answer: AnswerTo<'notOwned'> }

export function BeerToAdd({ answer, ...addition }: BeerToAddProps) {
  const { beerPage, newBeer, sending } = useTexts()
  const { id, friends, sentBy } = answer.catalogBeer
  return (
    <div className={styles.beer}>
      {friends.length > 0 && (
        <Card className={styles.friends}>
          <FriendsWithBeer title={beerPage.atFriends} friends={friends} />
        </Card>
      )}
      <AddActions beerId={id} label={newBeer.add} {...addition} />
      <SentByFriends sentBy={sentBy} title={sending.sentBy} />
    </div>
  )
}

type FormatToAddProps = Addition & { readonly answer: AnswerTo<'otherFormatOwned'> }

export function FormatToAdd({ answer, ...addition }: FormatToAddProps) {
  const texts = useTexts()
  const { id, formats } = answer.beer
  return (
    <>
      <Card className={screenStyles.note}>
        {formats.length > 1
          ? texts.newFormat.ownedFormats(formats.length)
          : texts.newFormat.ownedIn(formatInSentence(formats[0].format, texts))}
      </Card>
      <AddActions beerId={id} label={texts.newFormat.add} {...addition} />
    </>
  )
}
