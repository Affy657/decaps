import { Activity, useState } from 'react'
import type { Problem } from '@/shared/api/problem'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { additionProblemTitle } from './additionProblemTitle'
import type { BeerAnswer } from './beerAnswer'
import { BeerWords } from './BeerWords'
import { Corrections } from './Corrections'
import { LevelUp } from './LevelUp'
import { NextAddition } from './LimitReached'
import { NewBeer } from './NewBeer'
import { OutcomeScreen } from './OutcomeScreen'
import { AlreadyOwned, NewFormat } from './Owned'
import { AdditionProblem } from './ScanProblem'
import { sceneOf } from './scene'
import { Spray } from './Spray'
import { StagedBeer } from './StagedBeer'
import { BeerToAdd, FormatToAdd } from './ToAdd'
import type { AnswerTo } from './useScan'
import { WrongBeer } from './WrongBeer'
import { WrongFormat } from './WrongFormat'

type Sending = {
  readonly isSending: boolean
  readonly onAdd: () => void
  readonly onRetry: () => void
  readonly onScanAgain: () => void
}

type DetailsProps = Sending & {
  readonly answer: BeerAnswer
  readonly isNeverSeen: boolean
  readonly onSeeLevel: () => void
}

function Details({ answer, isNeverSeen, onSeeLevel, ...sending }: DetailsProps) {
  const { isSending, onAdd, onRetry, onScanAgain } = sending
  if (answer.outcome === 'notOwned') {
    return (
      <BeerToAdd answer={answer} isAdding={isSending} onAdd={onAdd} onScanAgain={onScanAgain} />
    )
  }
  if (answer.outcome === 'otherFormatOwned') {
    return (
      <FormatToAdd answer={answer} isAdding={isSending} onAdd={onAdd} onScanAgain={onScanAgain} />
    )
  }
  if (answer.outcome === 'limitReached') {
    return (
      <NextAddition
        at={answer.nextAdditionAt}
        beerId={answer.scannedBeer.id}
        isRetrying={isSending}
        onRetry={onRetry}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'alreadyOwned') {
    return <AlreadyOwned answer={answer} onScanAgain={onScanAgain} />
  }
  if (answer.outcome === 'newFormat') {
    return <NewFormat answer={answer} onSeeLevel={onSeeLevel} onScanAgain={onScanAgain} />
  }
  return (
    <NewBeer
      answer={answer}
      isNeverSeen={isNeverSeen}
      onSeeLevel={onSeeLevel}
      onScanAgain={onScanAgain}
    />
  )
}

type OwnedAnswer = AnswerTo<'newBeer' | 'newFormat' | 'alreadyOwned'>
type Panel = 'wrongBeer' | 'wrongFormat' | 'level'

const isOwned = (answer: BeerAnswer): answer is OwnedAnswer =>
  'beer' in answer && answer.outcome !== 'otherFormatOwned'

type BesideProps = {
  readonly panel: Panel
  readonly gtin: Gtin
  readonly answer: OwnedAnswer
  readonly onBack: () => void
  readonly onScanAgain: () => void
}

function Beside({ panel, gtin, answer, onBack, onScanAgain }: BesideProps) {
  const { beer, format } = answer
  if (panel === 'wrongBeer') {
    return <WrongBeer gtin={gtin} beer={beer} onBack={onBack} onScanAgain={onScanAgain} />
  }
  if (panel === 'wrongFormat') {
    return (
      <WrongFormat
        gtin={gtin}
        beerName={beer.name}
        format={format}
        onBack={onBack}
        onScanAgain={onScanAgain}
      />
    )
  }
  if (answer.outcome === 'alreadyOwned') return null
  return (
    <LevelUp
      beerId={beer.id}
      progress={answer.progress}
      gainedTier={answer.gainedTier}
      onScanAgain={onScanAgain}
    />
  )
}

function moodOf(isSending: boolean, isRefused: boolean) {
  if (isSending) return 'waiting'
  return isRefused ? 'refused' : undefined
}

type StepProps = Sending & {
  readonly answer: BeerAnswer
  readonly problem: Problem | null
  readonly isNeverSeen: boolean
  readonly isFirstAnswer: boolean
  readonly onOpen: (panel: Panel) => void
}

function Step({ answer, problem, isNeverSeen, isFirstAnswer, onOpen, ...sending }: StepProps) {
  const texts = useTexts()
  const { title, beer, ...scene } = sceneOf(answer, isNeverSeen, texts)
  const { cap, format, otherFormat, ...effects } = scene
  const { outcome } = answer
  const uncapping = outcome === 'newBeer'
  const opensUncapping = isFirstAnswer && uncapping
  const isRefused = problem !== null || outcome === 'limitReached'
  return (
    <OutcomeScreen
      {...effects}
      uncapping={uncapping}
      opensUncapping={opensUncapping}
      step={problem ?? outcome}
      title={problem === null ? title : additionProblemTitle(problem, texts)}
      stage={
        <>
          {uncapping && <Spray />}
          <StagedBeer
            beer={beer}
            format={format}
            otherFormat={otherFormat}
            cap={cap}
            capKey={outcome}
            uncapping={uncapping}
            opensUncapping={opensUncapping}
            mood={moodOf(sending.isSending, isRefused)}
          />
        </>
      }
      menu={
        isOwned(answer) &&
        !isNeverSeen && (
          <Corrections
            beerName={beer.name}
            onDispute={() => onOpen('wrongBeer')}
            onChangeFormat={answer.isFormatPicked ? () => onOpen('wrongFormat') : undefined}
          />
        )
      }
      words={<BeerWords beer={beer} />}
    >
      {problem === null ? (
        <Details
          answer={answer}
          isNeverSeen={isNeverSeen}
          onSeeLevel={() => onOpen('level')}
          {...sending}
        />
      ) : (
        <AdditionProblem
          beerId={beer.id}
          problem={problem}
          isRetrying={sending.isSending}
          onRetry={sending.onRetry}
          onScanAgain={sending.onScanAgain}
        />
      )}
    </OutcomeScreen>
  )
}

type ScannedBeerScreenProps = Omit<StepProps, 'onOpen'> & { readonly gtin: Gtin }

export function ScannedBeerScreen({ gtin, ...step }: ScannedBeerScreenProps) {
  const [panel, setPanel] = useState<Panel | null>(null)
  const { answer, onScanAgain } = step
  return (
    <>
      <Activity mode={panel === null ? 'visible' : 'hidden'}>
        <Step {...step} onOpen={setPanel} />
      </Activity>
      {panel !== null && isOwned(answer) && (
        <Beside
          panel={panel}
          gtin={gtin}
          answer={answer}
          onBack={() => setPanel(null)}
          onScanAgain={onScanAgain}
        />
      )}
    </>
  )
}
