import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ComponentType,
  type ReactElement,
} from 'react'
import { AddBeer } from '@/features/identify/AddBeer'
import type { Gtin } from '@/shared/domain/gtin'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { showsBeer } from './beerAnswer'
import { LimitReached } from './LimitReached'
import { otherProductOf, type OtherProduct } from './otherProduct'
import type { OtherProductScreenProps } from './OtherProductScreen'
import { PackRefused } from './PackRefused'
import { ScannedBeerScreen } from './ScannedBeerScreen'
import { ScannedExtra } from './ScannedExtra'
import { ScanProblem } from './ScanProblem'
import { shownAnswer, type Setback, type ShownAnswer } from './setback'
import type { useScan } from './useScan'

type JokeProps = Omit<OtherProductScreenProps, 'texts'>

function AsBeer({ onBeer }: Pick<JokeProps, 'onBeer'>) {
  useEffect(onBeer, [onBeer])
  return null
}

const OtherProductScreen = lazy<ComponentType<JokeProps>>(async () => {
  try {
    const [{ OtherProductScreen: Screen }, { otherProducts }] = await Promise.all([
      import('./OtherProductScreen'),
      loadPageTexts(),
    ])
    return { default: (props) => <Screen {...props} texts={otherProducts} /> }
  } catch {
    return { default: AsBeer }
  }
})

type ScanOutcomeProps = {
  readonly scan: ReturnType<typeof useScan>
  readonly onIdentify: () => void
  readonly onScanAgain: () => void
}

type JokeFirstProps = Omit<ScanOutcomeProps, 'onIdentify'> & {
  readonly product: OtherProduct | null
  readonly children: ReactElement
}

function JokeFirst({ scan, product, onScanAgain, children }: JokeFirstProps) {
  const [isBeer, setIsBeer] = useState(false)
  const takeAsBeer = useCallback(() => setIsBeer(true), [])
  if (scan.request === null || product === null || isBeer) return children
  return (
    <Suspense fallback={null}>
      <OtherProductScreen
        product={product}
        scanId={scan.request.scanId}
        onBeer={takeAsBeer}
        onScanAgain={onScanAgain}
      />
    </Suspense>
  )
}

const neverBeerOf = (gtin: Gtin) => {
  const product = otherProductOf(gtin)
  return product?.isSure === true ? product : null
}

type BeerEntryProps = ScanOutcomeProps & { readonly isFirstAddition: boolean }

function BeerEntry({ scan, isFirstAddition, onIdentify, onScanAgain }: BeerEntryProps) {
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
        setback={setback}
        isNeverSeen={isNeverSeen}
        isSending={scan.isSendingAgain}
        onAdd={scan.add}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'unknownCode') {
    return (
      <JokeFirst scan={scan} product={otherProductOf(gtin)} onScanAgain={onScanAgain}>
        <BeerEntry {...outcome} isFirstAddition={answer.isFirstAddition} />
      </JokeFirst>
    )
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
      <JokeFirst scan={scan} product={neverBeerOf(gtin)} onScanAgain={onScanAgain}>
        <LimitReached
          gtin={gtin}
          at={answer.nextAdditionAt}
          isRetrying={scan.isSendingAgain}
          onRetry={scan.retry}
          onScanAgain={onScanAgain}
        />
      </JokeFirst>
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
