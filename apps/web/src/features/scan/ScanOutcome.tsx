import { CircleHelp, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { hasGainedLevel } from '@/features/collection/progress'
import { problemTitle, type Problem } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Gtin } from '@/shared/domain/gtin'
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
import { WhichFormat } from './WhichFormat'

type AdditionProps = {
  readonly answer: AnswerTo<'newBeer' | 'newFormat'>
  readonly onScanAgain: () => void
}

function Addition({ answer, onScanAgain }: AdditionProps) {
  const [isLevelShown, setIsLevelShown] = useState(false)
  if (isLevelShown) return <LevelUp progress={answer.progress} onScanAgain={onScanAgain} />
  const onSeeLevel = hasGainedLevel(answer.progress, answer.earnedExperience)
    ? () => setIsLevelShown(true)
    : undefined
  return answer.outcome === 'newBeer' ? (
    <NewBeer answer={answer} onSeeLevel={onSeeLevel} onScanAgain={onScanAgain} />
  ) : (
    <NewFormat answer={answer} onSeeLevel={onSeeLevel} onScanAgain={onScanAgain} />
  )
}

type UnknownCodeProps = { readonly gtin: Gtin; readonly onScanAgain: () => void }

function UnknownCode({ gtin, onScanAgain }: UnknownCodeProps) {
  const texts = useTexts()
  return (
    <MessageScreen
      title={texts.errors.unknownGtin}
      titleRef={focusOnMount}
      picture={
        <ScanPicture icon={CircleHelp} capPosition="below">
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <Button fullWidth onClick={onScanAgain}>
        {texts.scan.again}
      </Button>
    </MessageScreen>
  )
}

type ScanProblemProps = UnknownCodeProps & {
  readonly problem: Problem
  readonly isRetrying: boolean
  readonly onRetry: () => void
}

function ScanProblem({ gtin, problem, isRetrying, onRetry, onScanAgain }: ScanProblemProps) {
  const texts = useTexts()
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
  readonly gtin: Gtin
  readonly scan: ReturnType<typeof useScan>
  readonly onScanAgain: () => void
}

type AnsweredProps = ScanOutcomeProps & { readonly answer: ScanAnswer }

function Answered({ answer, gtin, scan, onScanAgain }: AnsweredProps) {
  if (answer.outcome === 'unknownCode') return <UnknownCode gtin={gtin} onScanAgain={onScanAgain} />
  if (answer.outcome === 'pack') return <PackRefused onScanAgain={onScanAgain} />
  if (answer.outcome === 'alreadyOwned') {
    return <AlreadyOwned answer={answer} onScanAgain={onScanAgain} />
  }
  if (answer.outcome === 'formatNeeded') {
    return (
      <WhichFormat
        beerName={answer.beerName}
        isSending={scan.isSendingAgain}
        onChoose={scan.chooseFormat}
        onScanAgain={onScanAgain}
      />
    )
  }
  return <Addition answer={answer} onScanAgain={onScanAgain} />
}

export function ScanOutcome(props: ScanOutcomeProps) {
  const { gtin, scan, onScanAgain } = props
  if (scan.result === null) return null
  if (scan.result.kind === 'answered') return <Answered {...props} answer={scan.result.answer} />
  return (
    <ScanProblem
      gtin={gtin}
      problem={scan.result.problem}
      isRetrying={scan.isSendingAgain}
      onRetry={scan.retry}
      onScanAgain={onScanAgain}
    />
  )
}
