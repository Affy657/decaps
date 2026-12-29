import { useEffect } from 'react'
import { AddBeer } from '@/features/identify/AddBeer'
import type { Gtin } from '@/shared/domain/gtin'
import { showsBeer } from './beerAnswer'
import { LimitReached } from './LimitReached'
import { PackRefused } from './PackRefused'
import { ScannedBeerScreen } from './ScannedBeerScreen'
import { ScannedExtra } from './ScannedExtra'
import { ScanProblem } from './ScanProblem'
import { shownAnswer, type Setback, type ShownAnswer } from './setback'
import { isToAdd, type useScan } from './useScan'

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
  readonly answer: ShownAnswer
  readonly setback: Setback | null
  readonly isNeverSeen: boolean
}

function Answered({ gtin, answer, setback, isNeverSeen, ...outcome }: AnsweredProps) {
  const { scan, onScanAgain } = outcome
  if (showsBeer(answer)) {
    return (
      <ScannedBeerScreen
        gtin={gtin}
        answer={answer}
        beerToAdd={isToAdd(answer) ? answer : scan.beerToAdd}
        setback={setback}
        isNeverSeen={isNeverSeen}
        isSending={scan.isSendingAgain}
        onAdd={scan.add}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'unknownCode') {
    return <UnknownCode {...outcome} isFirstAddition={answer.isFirstAddition} />
  }
  if (answer.outcome === 'notABeer') {
    return (
      <ScannedExtra
        key={gtin}
        answer={answer}
        isNeverSeen={isNeverSeen}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'limitReached') {
    return (
      <LimitReached
        gtin={gtin}
        at={answer.nextAdditionAt}
        isRetrying={scan.isSendingAgain}
        onRetry={scan.retry}
        onScanAgain={onScanAgain}
      />
    )
  }
  return <PackRefused onScanAgain={onScanAgain} />
}

export function ScanOutcome(props: ScanOutcomeProps) {
  const { scan, onScanAgain } = props
  const { request, result, beerToAdd } = scan
  if (request === null || result === null) return null
  const { gtin } = request
  const shown = shownAnswer(result, beerToAdd)
  if (shown !== null) {
    const isNeverSeen = result.kind === 'answered' && result.isNeverSeen === true
    return <Answered {...props} {...shown} gtin={gtin} isNeverSeen={isNeverSeen} />
  }
  if (result.kind === 'answered') return null
  return (
    <ScanProblem
      gtin={gtin}
      problem={result.problem}
      isRetrying={scan.isSendingAgain}
      onRetry={scan.retry}
      onScanAgain={onScanAgain}
    />
  )
}
