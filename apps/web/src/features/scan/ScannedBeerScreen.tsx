import { Activity, useState } from 'react'
import { withShownName } from '@/features/beers/shownName'
import { useOpinion } from '@/features/collection/useOpinion'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'
import { useTexts } from '@/shared/i18n/useTexts'
import { Addition } from './Addition'
import { AlreadyOwned } from './AlreadyOwned'
import { isOwned, type BeerAnswer } from './beerAnswer'
import { BeerWords } from './BeerWords'
import { OutcomeScreen } from './OutcomeScreen'
import { sceneOf } from './scene'
import { ScannedBeerMenu, type Correction } from './ScannedBeerMenu'
import { waitsForNetwork, type Setback } from './setback'
import { Spray } from './Spray'
import { StagedBeer } from './StagedBeer'
import type { Addition as AdditionToSend } from './useScan'
import { WrongBeer } from './WrongBeer'
import { WrongFormat } from './WrongFormat'

type Panel = { readonly correction: Correction; readonly addition: AdditionToSend }

function additionToDispute(answer: BeerAnswer, addition: AdditionToSend): AdditionToSend | null {
  if (answer.outcome === 'notOwned') return addition
  const isFormatChosen = answer.outcome === 'otherFormatOwned' && answer.format === null
  return isFormatChosen ? { ...addition, opinion: null } : null
}

type BesideProps = {
  readonly panel: Panel
  readonly gtin: Gtin
  readonly answer: BeerAnswer
  readonly onBack: () => void
  readonly onScanAgain: () => void
}

function Beside({ panel, gtin, answer, onBack, onScanAgain }: BesideProps) {
  const texts = useTexts()
  const beer = 'beer' in answer ? answer.beer : withShownName(answer.catalogBeer, texts)
  const back = { gtin, onBack, onScanAgain }
  if (panel.correction === 'wrongFormat' && isOwned(answer)) {
    return <WrongFormat {...back} beerName={beer.name} format={answer.format} />
  }
  return <WrongBeer {...back} beer={beer} toAdd={additionToDispute(answer, panel.addition)} />
}

function moodOf(isSending: boolean, isRefused: boolean) {
  if (isSending) return 'waiting'
  return isRefused ? 'refused' : undefined
}

const stepOf = (outcome: string, setback: Setback | null) =>
  setback?.kind === 'problem' ? setback.problem : (setback?.kind ?? outcome)

type StepProps = {
  readonly answer: BeerAnswer
  readonly setback: Setback | null
  readonly isNeverSeen: boolean
  readonly isSending: boolean
  readonly onAdd: (addition: AdditionToSend) => void
  readonly onOpen: (panel: Panel) => void
  readonly onScanAgain: () => void
}

function Step({ answer, setback, isNeverSeen, onAdd, onOpen, ...step }: StepProps) {
  const { isSending, onScanAgain } = step
  const texts = useTexts()
  const [chosenFormat, setChosenFormat] = useState<BeerFormat | null>(null)
  const opinion = useOpinion('beer' in answer ? answer.beer : null, !isOwned(answer))
  const { title, beer, cap, otherFormat, uncapping, ...effects } = sceneOf(
    { answer, chosenFormat, setback, isNeverSeen },
    texts,
  )
  const { outcome } = answer
  const format = answer.format ?? chosenFormat
  const { rating, liked, taste, isChanged } = opinion
  const addition = { format, opinion: isChanged ? { rating, liked, taste } : null }
  return (
    <OutcomeScreen
      {...effects}
      uncapping={uncapping}
      step={stepOf(outcome, setback)}
      sheet={outcome === 'alreadyOwned' ? 'owned' : 'addition'}
      title={title}
      stage={
        <>
          {uncapping && <Spray />}
          <StagedBeer
            beer={beer}
            format={format}
            isFormatChosen={answer.format === null}
            otherFormat={otherFormat}
            cap={cap}
            capKey={outcome}
            uncapping={uncapping}
            mood={moodOf(isSending, setback !== null)}
          />
        </>
      }
      menu={
        <div inert={isSending || waitsForNetwork(setback)}>
          <ScannedBeerMenu
            beer={beer}
            answer={answer}
            format={format}
            isNeverSeen={isNeverSeen}
            onCorrect={(correction) => onOpen({ correction, addition })}
          />
        </div>
      }
      words={<BeerWords beer={beer} />}
    >
      {answer.outcome === 'alreadyOwned' ? (
        <AlreadyOwned answer={answer} onScanAgain={onScanAgain} />
      ) : (
        <Addition
          answer={answer}
          setback={setback}
          opinion={opinion}
          format={format}
          isNeverSeen={isNeverSeen}
          isSending={isSending}
          onChooseFormat={setChosenFormat}
          onAdd={() => onAdd(addition)}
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
      {panel !== null && (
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
