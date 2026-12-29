import { Activity, useState } from 'react'
import { useOpinion } from '@/features/collection/useOpinion'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { Addition } from './Addition'
import { AlreadyOwned } from './AlreadyOwned'
import { isOwned, type BeerAnswer, type OwnedAnswer } from './beerAnswer'
import { BeerWords } from './BeerWords'
import { Corrections } from './Corrections'
import { LevelUp } from './LevelUp'
import { OutcomeScreen } from './OutcomeScreen'
import { sceneOf } from './scene'
import type { Setback } from './setback'
import { Spray } from './Spray'
import { StagedBeer } from './StagedBeer'
import type { Addition as AdditionToSend, BeerToAdd } from './useScan'
import { WrongBeer } from './WrongBeer'
import { WrongFormat } from './WrongFormat'

type Panel = 'wrongBeer' | 'wrongFormat' | 'level'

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

const stepOf = (outcome: string, setback: Setback | null) =>
  setback?.kind === 'problem' ? setback.problem : (setback?.kind ?? outcome)

type StepProps = {
  readonly answer: BeerAnswer
  readonly beerToAdd: BeerToAdd | null
  readonly setback: Setback | null
  readonly isNeverSeen: boolean
  readonly isSending: boolean
  readonly onAdd: (addition: AdditionToSend) => void
  readonly onOpen: (panel: Panel) => void
  readonly onScanAgain: () => void
}

function Step({ answer, setback, isNeverSeen, onAdd, onOpen, ...step }: StepProps) {
  const { beerToAdd, isSending, onScanAgain } = step
  const texts = useTexts()
  const [chosenFormat, setChosenFormat] = useState<BeerFormat | null>(null)
  const opinion = useOpinion('beer' in answer ? answer.beer : null, !isOwned(answer))
  const { title, beer, cap, otherFormat, ...effects } = sceneOf(
    { answer, setback, isNeverSeen },
    texts,
  )
  const { outcome } = answer
  const format = answer.format ?? chosenFormat
  const uncapping = outcome === 'newBeer'
  const opensUncapping = uncapping && beerToAdd === null
  const add = (chosen: BeerFormat) => {
    const { rating, liked, taste, isChanged } = opinion
    onAdd({ format: chosen, opinion: isChanged ? { rating, liked, taste } : null })
  }
  return (
    <OutcomeScreen
      {...effects}
      uncapping={uncapping}
      opensUncapping={opensUncapping}
      step={stepOf(outcome, setback)}
      sheet={outcome === 'alreadyOwned' ? 'owned' : 'addition'}
      title={title}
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
            mood={moodOf(isSending, setback !== null)}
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
      {answer.outcome === 'alreadyOwned' ? (
        <AlreadyOwned answer={answer} onScanAgain={onScanAgain} />
      ) : (
        <Addition
          answer={answer}
          beerToAdd={beerToAdd}
          setback={setback}
          opinion={opinion}
          format={format}
          isNeverSeen={isNeverSeen}
          isSending={isSending}
          onChooseFormat={setChosenFormat}
          onAdd={add}
          onSeeLevel={() => onOpen('level')}
          onScanAgain={onScanAgain}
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
