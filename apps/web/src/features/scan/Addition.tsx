import { useRef, useState } from 'react'
import { InstallSuggestion } from '@/features/account/InstallSuggestion'
import { FormatField } from '@/features/beers/FormatField'
import { formatInSentence } from '@/features/collection/formatName'
import { FriendsWithBeer } from '@/features/collection/FriendsWithBeer'
import { MissingPhoto } from '@/features/collection/MissingPhoto'
import { hasGainedLevel } from '@/features/collection/progress'
import { SentByFriends } from '@/features/collection/SentByFriends'
import { UnsavedChange } from '@/features/collection/UnsavedChange'
import type { useOpinion } from '@/features/collection/useOpinion'
import { AdvancedSeries } from '@/features/series/AdvancedSeries'
import { useSeries } from '@/features/series/useSeries'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import type { BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Addition.module.css'
import { isOwned, type AdditionStep } from './beerAnswer'
import { Gains } from './Gains'
import { NextAddition } from './LimitReached'
import { OpinionCard } from './OpinionCard'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import { AdditionProblem } from './ScanProblem'
import { SeeLevel } from './SeeLevel'
import type { Setback } from './setback'
import type { AnswerTo, BeerToAdd } from './useScan'

function ownedFormats({ beer: { formats } }: AnswerTo<'otherFormatOwned'>, texts: Texts): string {
  return formats.length > 1
    ? texts.newFormat.ownedFormats(formats.length)
    : texts.newFormat.ownedIn(formatInSentence(formats[0].format, texts))
}

function Introduction({ answer, isNeverSeen }: Pick<AdditionProps, 'answer' | 'isNeverSeen'>) {
  const texts = useTexts()
  if (answer.outcome === 'otherFormatOwned') {
    return <Card className={screenStyles.note}>{ownedFormats(answer, texts)}</Card>
  }
  if (answer.outcome === 'newFormat') return null
  const [sentBy, title] =
    answer.outcome === 'newBeer'
      ? [answer.sentBy, texts.sending.hadSent]
      : [answer.catalogBeer.sentBy, texts.sending.sentBy]
  return (
    <>
      <SentByFriends sentBy={sentBy} title={title} />
      {isNeverSeen && <Card className={screenStyles.note}>{texts.identify.thanks}</Card>}
    </>
  )
}

function Celebration({ answer }: { readonly answer: AdditionStep }) {
  if (!isOwned(answer)) return null
  const { outcome, beer, format } = answer
  return (
    <>
      {beer.missingPhotos.includes(format) && (
        <div className={styles.photo}>
          <MissingPhoto beer={beer} format={format} replace />
        </div>
      )}
      <div className={styles.install}>
        {outcome === 'newBeer' && answer.beerCount === 1 && <InstallSuggestion />}
      </div>
    </>
  )
}

function Friends({ beerToAdd }: { readonly beerToAdd: BeerToAdd | null }) {
  const { beerPage } = useTexts()
  if (beerToAdd?.outcome !== 'notOwned' || beerToAdd.catalogBeer.friends.length === 0) return null
  return (
    <Card className={styles.friends}>
      <FriendsWithBeer title={beerPage.atFriends} friends={beerToAdd.catalogBeer.friends} />
    </Card>
  )
}

type ActionsProps = {
  readonly answer: AdditionStep
  readonly isSending: boolean
  readonly onAdd: () => void
  readonly onSeeLevel: () => void
  readonly onScanAgain: () => void
}

function Actions({ answer, isSending, onAdd, onSeeLevel, onScanAgain }: ActionsProps) {
  const { newBeer } = useTexts()
  if (!isOwned(answer)) {
    return (
      <OutcomeActions
        beerId={beerIdOf(answer)}
        isAdded={false}
        main={
          <Button fullWidth loading={isSending} onClick={onAdd}>
            {newBeer.add}
          </Button>
        }
        onScanAgain={onScanAgain}
      />
    )
  }
  const { beer, progress, earnedExperience } = answer
  return (
    <OutcomeActions
      beerId={beer.id}
      main={
        hasGainedLevel(progress, earnedExperience) ? <SeeLevel onSee={onSeeLevel} /> : undefined
      }
      onScanAgain={onScanAgain}
    />
  )
}

const beerIdOf = (answer: AdditionStep) =>
  answer.outcome === 'notOwned' ? answer.catalogBeer.id : answer.beer.id

type RefusedProps = Pick<ActionsProps, 'answer' | 'isSending' | 'onAdd' | 'onScanAgain'> & {
  readonly setback: Setback
}

function Refused({ setback, answer, isSending, onAdd, onScanAgain }: RefusedProps) {
  const retrying = { beerId: beerIdOf(answer), isRetrying: isSending, onRetry: onAdd, onScanAgain }
  return setback.kind === 'limit' ? (
    <NextAddition at={setback.nextAdditionAt} {...retrying} />
  ) : (
    <AdditionProblem problem={setback.problem} {...retrying} />
  )
}

type AdditionProps = {
  readonly answer: AdditionStep
  readonly beerToAdd: BeerToAdd | null
  readonly setback: Setback | null
  readonly opinion: ReturnType<typeof useOpinion>
  readonly format: BeerFormat | null
  readonly isNeverSeen: boolean
  readonly isSending: boolean
  readonly onChooseFormat: (format: BeerFormat | null) => void
  readonly onAdd: (format: BeerFormat) => void
  readonly onSeeLevel: () => void
  readonly onScanAgain: () => void
}

const waitsForNetwork = (setback: Setback | null) =>
  setback?.kind === 'problem' && setback.problem === 'offline'

export function Addition({
  answer,
  beerToAdd,
  setback,
  opinion,
  format,
  isNeverSeen,
  isSending,
  onChooseFormat,
  onAdd,
  onSeeLevel,
  onScanAgain,
}: AdditionProps) {
  const { whichFormat } = useTexts()
  useSeries()
  const formatRef = useRef<HTMLFieldSetElement>(null)
  const [isChecked, setIsChecked] = useState(false)
  const add = () => {
    if (format !== null) {
      onAdd(format)
      return
    }
    vibrate('refused')
    setIsChecked(true)
    formatRef.current?.focus()
  }
  const sending = { answer, isSending, onAdd: add, onScanAgain }
  return (
    <>
      <Introduction answer={answer} isNeverSeen={isNeverSeen} />
      <div inert={isSending || waitsForNetwork(setback)}>
        {answer.format === null && (
          <div className={styles.format}>
            <FormatField
              label={whichFormat.title}
              fieldsetRef={formatRef}
              format={format}
              isChecked={isChecked}
              onChange={onChooseFormat}
            />
          </div>
        )}
        <OpinionCard opinion={opinion} />
      </div>
      {isOwned(answer) && <UnsavedChange />}
      {setback === null ? (
        <>
          <Celebration answer={answer} />
          <Gains answer={answer} format={format} />
          {answer.outcome === 'newBeer' && <AdvancedSeries beer={answer.beer} />}
          <Actions {...sending} onSeeLevel={onSeeLevel} />
          <Friends beerToAdd={beerToAdd} />
        </>
      ) : (
        <Refused setback={setback} {...sending} />
      )}
    </>
  )
}
