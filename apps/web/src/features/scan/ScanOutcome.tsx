import { useEffect } from 'react'
import { WhichFormat } from '@/features/beers/WhichFormat'
import { AddBeer } from '@/features/identify/AddBeer'
import type { Problem } from '@/shared/api/problem'
import { BackStep } from '@/shared/BackStep'
import type { Gtin } from '@/shared/domain/gtin'
import { showsBeer } from './beerAnswer'
import { LimitReached } from './LimitReached'
import { PackRefused } from './PackRefused'
import { ScannedBeerScreen } from './ScannedBeerScreen'
import { ScannedExtra } from './ScannedExtra'
import { ScanProblem } from './ScanProblem'
import type { ScanAnswer, useScan } from './useScan'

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
  readonly problem?: Problem
  readonly isNeverSeen?: boolean
}

function Answered({ gtin, answer, problem, isNeverSeen = false, ...outcome }: AnsweredProps) {
  const { scan, onScanAgain } = outcome
  if (showsBeer(answer)) {
    return (
      <ScannedBeerScreen
        gtin={gtin}
        answer={answer}
        problem={problem ?? null}
        isNeverSeen={isNeverSeen}
        isFirstAnswer={scan.request?.isAddition !== true}
        isSending={scan.isSendingAgain}
        onAdd={scan.add}
        onRetry={scan.retry}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'unknownCode') {
    return <UnknownCode {...outcome} isFirstAddition={answer.isFirstAddition} />
  }
  if (answer.outcome === 'notABeer') {
    return <ScannedExtra key={gtin} answer={answer} onScanAgain={onScanAgain} />
  }
  if (answer.outcome === 'pack') return <PackRefused onScanAgain={onScanAgain} />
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

export function ScanOutcome(props: ScanOutcomeProps) {
  const { scan, onScanAgain } = props
  const { request, result, beerToAdd } = scan
  if (request === null || result === null) return null
  const { gtin } = request
  if (result.kind === 'answered') {
    return (
      <Answered
        {...props}
        gtin={gtin}
        answer={result.answer}
        isNeverSeen={result.isNeverSeen === true}
      />
    )
  }
  const { problem } = result
  if (beerToAdd !== null) {
    return <Answered {...props} gtin={gtin} answer={beerToAdd} problem={problem} />
  }
  return (
    <ScanProblem
      gtin={gtin}
      problem={problem}
      isRetrying={scan.isSendingAgain}
      onRetry={scan.retry}
      onScanAgain={onScanAgain}
    />
  )
}
