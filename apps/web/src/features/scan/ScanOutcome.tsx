import { CircleHelp, WifiOff } from 'lucide-react'
import { Activity, useEffect, useState } from 'react'
import { WhichFormat } from '@/features/beers/WhichFormat'
import { hasGainedLevel } from '@/features/collection/progress'
import { AddBeer } from '@/features/identify/AddBeer'
import { problemTitle, type Problem } from '@/shared/api/problem'
import { BackStep } from '@/shared/BackStep'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
import { useVibrationWhen } from '@/shared/feedback/useVibrationWhen'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { arriveAtTop } from '@/shared/arriveAtTop'
import { AlreadyOwned } from './AlreadyOwned'
import { BarcodeCard } from './BarcodeCard'
import { LevelUp } from './LevelUp'
import { LimitReached } from './LimitReached'
import { NewBeer } from './NewBeer'
import { NewFormat } from './NewFormat'
import { NotOwned } from './NotOwned'
import { OtherFormatOwned } from './OtherFormatOwned'
import { PackRefused } from './PackRefused'
import { ScanPicture } from './ScanPicture'
import type { AnswerTo, ScanAnswer, useScan } from './useScan'
import { WrongBeer } from './WrongBeer'
import { WrongFormat } from './WrongFormat'

type AdditionProps = {
  readonly answer: AnswerTo<'newBeer' | 'newFormat'>
  readonly isNeverSeen: boolean
  readonly onDispute: () => void
  readonly onChangeFormat?: (() => void) | undefined
  readonly onScanAgain: () => void
}

function Addition({ answer, isNeverSeen, onDispute, ...actions }: AdditionProps) {
  const [isLevelShown, setIsLevelShown] = useState(false)
  if (isLevelShown) {
    return (
      <LevelUp
        beerId={answer.beer.id}
        progress={answer.progress}
        gainedTier={answer.gainedTier}
        onScanAgain={actions.onScanAgain}
      />
    )
  }
  const onSeeLevel = hasGainedLevel(answer.progress, answer.earnedExperience)
    ? () => setIsLevelShown(true)
    : undefined
  return answer.outcome === 'newBeer' ? (
    <NewBeer
      answer={answer}
      isNeverSeen={isNeverSeen}
      onSeeLevel={onSeeLevel}
      onDispute={isNeverSeen ? undefined : onDispute}
      {...actions}
    />
  ) : (
    <NewFormat answer={answer} onSeeLevel={onSeeLevel} {...actions} />
  )
}

type CollectedProps = {
  readonly gtin: Gtin
  readonly answer: AnswerTo<'newBeer' | 'newFormat' | 'alreadyOwned'>
  readonly isNeverSeen: boolean
  readonly onScanAgain: () => void
}

function Collected({ gtin, answer, isNeverSeen, onScanAgain }: CollectedProps) {
  const [doubt, setDoubt] = useState<'beer' | 'format' | null>(null)
  const giveUp = () => setDoubt(null)
  const actions = {
    onDispute: () => setDoubt('beer'),
    onChangeFormat: answer.isFormatPicked ? () => setDoubt('format') : undefined,
    onScanAgain,
  }
  return (
    <>
      <Activity mode={doubt === null ? 'visible' : 'hidden'}>
        {answer.outcome === 'alreadyOwned' ? (
          <AlreadyOwned answer={answer} {...actions} />
        ) : (
          <Addition answer={answer} isNeverSeen={isNeverSeen} {...actions} />
        )}
      </Activity>
      {doubt === 'beer' && (
        <WrongBeer gtin={gtin} beer={answer.beer} onBack={giveUp} onScanAgain={onScanAgain} />
      )}
      {doubt === 'format' && (
        <WrongFormat
          gtin={gtin}
          beerName={answer.beer.name}
          format={answer.format}
          onBack={giveUp}
          onScanAgain={onScanAgain}
        />
      )}
    </>
  )
}

function messageOf(problem: Problem, texts: Texts) {
  if (problem === 'tooManyCalls') {
    return { title: texts.outage.title, description: texts.errors.tooManyCalls }
  }
  return {
    title: problemTitle(problem, texts),
    description: problem === 'offline' ? texts.scan.offlineHint : undefined,
  }
}

type ScanProblemProps = {
  readonly gtin: Gtin
  readonly onScanAgain: () => void
  readonly problem: Problem
  readonly isRetrying: boolean
  readonly onRetry: () => void
}

function ScanProblem({ gtin, problem, isRetrying, onRetry, onScanAgain }: ScanProblemProps) {
  const texts = useTexts()
  useVibrationWhen(!isRetrying, 'refused')
  const isOffline = problem === 'offline'
  return (
    <MessageScreen
      tone="error"
      {...messageOf(problem, texts)}
      titleRef={arriveAtTop}
      picture={
        <ScanPicture icon={isOffline ? WifiOff : CircleHelp} tone="red" capPosition="below">
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <Button fullWidth loading={isRetrying} onClick={onRetry}>
        {texts.common.retry}
      </Button>
      <Button variant="secondary" fullWidth onClick={onScanAgain}>
        {texts.scan.again}
      </Button>
    </MessageScreen>
  )
}

type ScanOutcomeProps = {
  readonly scan: ReturnType<typeof useScan>
  readonly onIdentify: () => void
  readonly onScanAgain: () => void
}

type UnknownCodeProps = ScanOutcomeProps & { readonly isFirstAddition: boolean }

function UnknownCode({ scan, isFirstAddition, onIdentify, onScanAgain }: UnknownCodeProps) {
  useEffect(onIdentify, [onIdentify])
  if (scan.request === null) return null
  const { gtin, scanId } = scan.request
  return (
    <AddBeer
      gtin={gtin}
      scanId={scanId}
      isFirstAddition={isFirstAddition}
      onSaved={scan.keep}
      onAdded={scan.settle}
      onCancel={onScanAgain}
    />
  )
}

type AnsweredProps = ScanOutcomeProps & {
  readonly gtin: Gtin
  readonly answer: ScanAnswer
  readonly isNeverSeen: boolean
}

function Answered({ gtin, answer, isNeverSeen, ...outcome }: AnsweredProps) {
  const { scan, onScanAgain } = outcome
  if (answer.outcome === 'unknownCode') {
    return <UnknownCode {...outcome} isFirstAddition={answer.isFirstAddition} />
  }
  if (answer.outcome === 'pack') return <PackRefused onScanAgain={onScanAgain} />
  const addition = { isAdding: scan.isSendingAgain, onAdd: scan.add, onScanAgain }
  if (answer.outcome === 'notOwned') return <NotOwned answer={answer} {...addition} />
  if (answer.outcome === 'otherFormatOwned') {
    return <OtherFormatOwned answer={answer} {...addition} />
  }
  if (answer.outcome === 'limitReached') {
    return (
      <LimitReached
        gtin={gtin}
        answer={answer}
        isRetrying={scan.isSendingAgain}
        onRetry={scan.retry}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'formatNeeded') {
    return (
      <>
        <BackStep onBack={scan.goBackToBeer} />
        <WhichFormat
          beerName={answer.beerName}
          isSending={scan.isSendingAgain}
          onChoose={scan.chooseFormat}
          onBack={scan.goBackToBeer}
        />
      </>
    )
  }
  return (
    <Collected gtin={gtin} answer={answer} isNeverSeen={isNeverSeen} onScanAgain={onScanAgain} />
  )
}

export function ScanOutcome(props: ScanOutcomeProps) {
  const { scan, onScanAgain } = props
  const { request, result } = scan
  if (request === null || result === null) return null
  if (result.kind === 'answered') {
    return (
      <Answered
        {...props}
        gtin={request.gtin}
        answer={result.answer}
        isNeverSeen={result.isNeverSeen === true}
      />
    )
  }
  return (
    <ScanProblem
      gtin={request.gtin}
      problem={result.problem}
      isRetrying={scan.isSendingAgain}
      onRetry={scan.retry}
      onScanAgain={onScanAgain}
    />
  )
}
