import { lazy, Suspense, useEffect, useState } from 'react'
import { AddBeer } from '@/features/identify/AddBeer'
import type { Gtin } from '@/shared/domain/gtin'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { showsBeer } from './beerAnswer'
import { LimitReached } from './LimitReached'
import { otherProductOf } from './otherProduct'
import type { OtherProductScreenProps } from './OtherProductScreen'
import { PackRefused } from './PackRefused'
import { ScannedBeerScreen } from './ScannedBeerScreen'
import { ScannedExtra } from './ScannedExtra'
import { ScanProblem } from './ScanProblem'
import { shownAnswer, type Setback, type ShownAnswer } from './setback'
import { isToAdd, type useScan } from './useScan'

const OtherProductScreen = lazy(async () => {
  const [{ OtherProductScreen: Screen }, { otherProducts }] = await Promise.all([
    import('./OtherProductScreen'),
    loadPageTexts(),
  ])
  return {
    default: (props: Omit<OtherProductScreenProps, 'texts'>) => (
      <Screen {...props} texts={otherProducts} />
    ),
  }
})

type ScanOutcomeProps = {
  readonly scan: ReturnType<typeof useScan>
  readonly onIdentify: () => void
  readonly onScanAgain: () => void
}

type UnknownCodeProps = ScanOutcomeProps & { readonly isFirstAddition: boolean }

function BeerEntry({ scan, isFirstAddition, onIdentify, onScanAgain }: UnknownCodeProps) {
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

function UnknownCode(props: UnknownCodeProps) {
  const { scan, onScanAgain } = props
  const [isBeer, setIsBeer] = useState(false)
  const product = scan.request === null ? null : otherProductOf(scan.request.gtin)
  if (scan.request === null || product === null || isBeer) return <BeerEntry {...props} />
  return (
    <Suspense fallback={null}>
      <OtherProductScreen
        product={product}
        scanId={scan.request.scanId}
        onBeer={() => setIsBeer(true)}
        onScanAgain={onScanAgain}
      />
    </Suspense>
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
