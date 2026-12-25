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
import { useVibrationOnArrival } from '@/shared/feedback/useVibrationOnArrival'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { AlreadyOwned } from './AlreadyOwned'
import { BarcodeCard } from './BarcodeCard'
import { LevelUp } from './LevelUp'
import { NewBeer } from './NewBeer'
import { NewFormat } from './NewFormat'
import { PackRefused } from './PackRefused'
import { ScanPicture } from './ScanPicture'
import type { AnswerTo, ScanAnswer, useScan } from './useScan'
import { WrongBeer } from './WrongBeer'

type AdditionProps = {
  readonly answer: AnswerTo<'newBeer' | 'newFormat'>
  readonly isNeverSeen: boolean
  readonly onDispute: () => void
  readonly onScanAgain: () => void
}

function Addition({ answer, isNeverSeen, onDispute, onScanAgain }: AdditionProps) {
  const [isLevelShown, setIsLevelShown] = useState(false)
  if (isLevelShown) return <LevelUp progress={answer.progress} onScanAgain={onScanAgain} />
  const onSeeLevel = hasGainedLevel(answer.progress, answer.earnedExperience)
    ? () => setIsLevelShown(true)
    : undefined
  return answer.outcome === 'newBeer' ? (
    <NewBeer
      answer={answer}
      isNeverSeen={isNeverSeen}
      onSeeLevel={onSeeLevel}
      onDispute={isNeverSeen ? undefined : onDispute}
      onScanAgain={onScanAgain}
    />
  ) : (
    <NewFormat answer={answer} onSeeLevel={onSeeLevel} onScanAgain={onScanAgain} />
  )
}

type CollectedProps = {
  readonly gtin: Gtin
  readonly answer: AnswerTo<'newBeer' | 'newFormat' | 'alreadyOwned'>
  readonly isNeverSeen: boolean
  readonly onScanAgain: () => void
}

function Collected({ gtin, answer, isNeverSeen, onScanAgain }: CollectedProps) {
  const [isDisputed, setIsDisputed] = useState(false)
  const giveUp = () => setIsDisputed(false)
  const actions = { onDispute: () => setIsDisputed(true), onScanAgain }
  return (
    <>
      <Activity mode={isDisputed ? 'hidden' : 'visible'}>
        {answer.outcome === 'alreadyOwned' ? (
          <AlreadyOwned answer={answer} {...actions} />
        ) : (
          <Addition answer={answer} isNeverSeen={isNeverSeen} {...actions} />
        )}
      </Activity>
      {isDisputed && (
        <WrongBeer gtin={gtin} beer={answer.beer} onBack={giveUp} onScanAgain={onScanAgain} />
      )}
    </>
  )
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
  useVibrationOnArrival('refused')
  const isOffline = problem === 'offline'
  return (
    <MessageScreen
      tone="error"
      title={problemTitle(problem, texts)}
      titleRef={focusOnMount}
      {...(isOffline && { description: texts.scan.offlineHint })}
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

function UnknownCode({ scan, onIdentify, onScanAgain }: ScanOutcomeProps) {
  useEffect(onIdentify, [onIdentify])
  if (scan.request === null) return null
  const { gtin, scanId } = scan.request
  return (
    <AddBeer
      gtin={gtin}
      scanId={scanId}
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
  const texts = useTexts()
  const { scan, onScanAgain } = outcome
  if (answer.outcome === 'unknownCode') return <UnknownCode {...outcome} />
  if (answer.outcome === 'pack') return <PackRefused onScanAgain={onScanAgain} />
  if (answer.outcome === 'formatNeeded') {
    return (
      <>
        <BackStep onBack={onScanAgain} />
        <WhichFormat
          text={texts.whichFormat.text(answer.beerName)}
          isSending={scan.isSendingAgain}
          onChoose={scan.chooseFormat}
          onBack={onScanAgain}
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
