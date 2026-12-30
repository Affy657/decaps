import { useRef, useState } from 'react'
import { BeerForm } from '@/features/beers/BeerForm'
import { BeerNameField } from '@/features/identify/BeerNameField'
import { beerOf, UNNAMED, type NamedBeer } from '@/features/identify/draft'
import { problemText } from '@/shared/api/problem'
import { BackStep } from '@/shared/BackStep'
import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import type { Gtin } from '@/shared/domain/gtin'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { Corrected } from './Corrected'
import { AdditionLimitError, useDispute } from './useDispute'
import type { Addition } from './useScan'

type DisputedBeer = { readonly id: string; readonly name: string }

const isSameBeer = (right: NamedBeer, disputed: DisputedBeer) =>
  right.knownBeer?.id === disputed.id ||
  (right.knownBeer === null &&
    keptBeerName(right.name).toLowerCase() === disputed.name.toLowerCase())

function problemOfName(right: NamedBeer, disputed: DisputedBeer, texts: Texts) {
  if (!isBeerName(right.name)) return texts.errors.invalidBeerName
  return isSameBeer(right, disputed) ? texts.wrongBeer.same : undefined
}

const problemOfDispute = (error: Error | null, texts: Texts) =>
  error instanceof AdditionLimitError
    ? texts.limitReached.nextAddition(error.waitSeconds)
    : problemText(error, texts)

type SentProps = {
  readonly gtin: Gtin
  readonly right: NamedBeer
  readonly onScanAgain: () => void
}

function Sent({ right, ...corrected }: SentProps) {
  const { wrongBeer } = useTexts()
  return right.knownBeer === null ? (
    <Corrected {...corrected} title={wrongBeer.notedTitle} text={wrongBeer.notedText} />
  ) : (
    <Corrected
      {...corrected}
      title={wrongBeer.correctedTitle}
      text={wrongBeer.correctedText(right.name)}
    />
  )
}

type WrongBeerProps = {
  readonly gtin: Gtin
  readonly beer: DisputedBeer
  readonly toAdd: Addition | null
  readonly onBack: () => void
  readonly onScanAgain: () => void
}

export function WrongBeer({ gtin, beer, toAdd, onBack, onScanAgain }: WrongBeerProps) {
  const texts = useTexts()
  const { common, wrongBeer } = texts
  const sendRef = useRef<HTMLButtonElement>(null)
  const [right, setRight] = useState(UNNAMED)
  const [isChecked, setIsChecked] = useState(false)
  const dispute = useDispute(gtin, toAdd)
  const nameProblem = problemOfName(right, beer, texts)

  if (dispute.isSuccess) return <Sent gtin={gtin} right={right} onScanAgain={onScanAgain} />

  const change = (named: NamedBeer) => {
    if (dispute.isPending) return
    setRight(named)
    setIsChecked(false)
    dispute.reset()
  }
  const send = () => {
    setIsChecked(true)
    if (nameProblem === undefined && !dispute.isPending) dispute.mutate(beerOf(right))
  }
  return (
    <>
      <BackStep onBack={onBack} />
      <BeerForm
        title={wrongBeer.title}
        backLabel={common.back}
        sendLabel={common.send}
        sendRef={sendRef}
        intro={<p>{wrongBeer.text(beer.name)}</p>}
        problem={problemOfDispute(dispute.error, texts)}
        sending={dispute.isPending}
        onBack={onBack}
        onSend={send}
      >
        <BeerNameField
          gtin={gtin}
          beer={right}
          knownHint={wrongBeer.knownBeer}
          error={isChecked ? nameProblem : undefined}
          readOnly={dispute.isPending}
          onChange={change}
          onChosen={() => sendRef.current?.focus()}
        />
      </BeerForm>
    </>
  )
}
