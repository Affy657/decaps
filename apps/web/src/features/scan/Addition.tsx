import { useRef, useState } from 'react'
import { FormatField } from '@/features/beers/FormatField'
import { formatInSentence } from '@/features/collection/formatName'
import { NextMissingInfo } from '@/features/collection/NextMissingInfo'
import { UnsavedChange } from '@/features/collection/UnsavedChange'
import type { useOpinion } from '@/features/collection/useOpinion'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import type { BeerFormat } from '@/shared/domain/format'
import { vibrate } from '@/shared/feedback/vibrations'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Addition.module.css'
import { AtFriends } from './AtFriends'
import { beerIdOf, isOwned, type AdditionStep } from './beerAnswer'
import { Gains } from './Gains'
import { LevelGained } from './LevelGained'
import { NextAddition } from './LimitReached'
import { OpinionCard } from './OpinionCard'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import { AdditionProblem } from './ScanProblem'
import type { Setback } from './setback'
import type { AnswerTo } from './useScan'

function ownedFormats({ beer: { formats } }: AnswerTo<'otherFormatOwned'>, texts: Texts): string {
  return formats.length > 1
    ? texts.newFormat.ownedFormats(formats.length)
    : texts.newFormat.ownedIn(formatInSentence(formats[0].format, texts))
}

function Celebration({ answer, isNeverSeen }: Pick<AdditionProps, 'answer' | 'isNeverSeen'>) {
  const { identify } = useTexts()
  if (!isOwned(answer)) return null
  const { outcome, beer, format } = answer
  const asksFacts = outcome === 'newBeer' && !isNeverSeen
  return (
    <>
      {isNeverSeen && <Card className={screenStyles.note}>{identify.thanks}</Card>}
      <NextMissingInfo beer={asksFacts ? beer : { ...beer, awaitedFields: [] }} format={format} />
    </>
  )
}

type ActionsProps = {
  readonly answer: AdditionStep
  readonly isSending: boolean
  readonly onAdd: () => void
  readonly onScanAgain: () => void
}

function Actions({ answer, isSending, onAdd, onScanAgain }: ActionsProps) {
  const { newBeer, newFormat } = useTexts()
  if (isOwned(answer)) return <OutcomeActions beerId={answer.beer.id} onScanAgain={onScanAgain} />
  return (
    <OutcomeActions
      beerId={beerIdOf(answer)}
      isAdded={false}
      main={
        <Button fullWidth loading={isSending} onClick={onAdd}>
          {answer.outcome === 'notOwned' ? newBeer.add : newFormat.add}
        </Button>
      }
      onScanAgain={onScanAgain}
    />
  )
}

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
  readonly setback: Setback | null
  readonly opinion: ReturnType<typeof useOpinion>
  readonly format: BeerFormat | null
  readonly isNeverSeen: boolean
  readonly isSending: boolean
  readonly onChooseFormat: (format: BeerFormat | null) => void
  readonly onAdd: (format: BeerFormat) => void
  readonly onScanAgain: () => void
}

const waitsForNetwork = (setback: Setback | null) =>
  setback?.kind === 'problem' && setback.problem === 'offline'

export function Addition({
  answer,
  setback,
  opinion,
  format,
  isNeverSeen,
  isSending,
  onChooseFormat,
  onAdd,
  onScanAgain,
}: AdditionProps) {
  const texts = useTexts()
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
      {answer.outcome === 'otherFormatOwned' && (
        <p className={styles.owned}>{ownedFormats(answer, texts)}</p>
      )}
      {setback === null && <LevelGained answer={answer} />}
      <div inert={isSending || waitsForNetwork(setback)}>
        {answer.format === null && (
          <div className={styles.format}>
            <FormatField
              label={texts.whichFormat.title}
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
          <Gains answer={answer} format={format} />
          <Celebration answer={answer} isNeverSeen={isNeverSeen} />
          <AtFriends answer={answer} />
          <Actions {...sending} />
        </>
      ) : (
        <Refused setback={setback} {...sending} />
      )}
    </>
  )
}
