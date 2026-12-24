import { Check } from 'lucide-react'
import { useRef, useState } from 'react'
import { BeerForm } from '@/features/beers/BeerForm'
import { BeerNameField } from '@/features/identify/BeerNameField'
import { beerOf, UNNAMED, type NamedBeer } from '@/features/identify/draft'
import { problemText } from '@/shared/api/problem'
import { BackStep } from '@/shared/BackStep'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import type { Gtin } from '@/shared/domain/gtin'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { BarcodeCard } from './BarcodeCard'
import { ScanPicture } from './ScanPicture'
import { useDispute } from './useDispute'

type DisputedBeer = { readonly id: string; readonly name: string }

const isSameBeer = (right: NamedBeer, disputed: DisputedBeer) =>
  right.knownBeer === disputed.id ||
  (right.knownBeer === null &&
    keptBeerName(right.name).toLowerCase() === disputed.name.toLowerCase())

function problemOfName(right: NamedBeer, disputed: DisputedBeer, texts: Texts) {
  if (!isBeerName(right.name)) return texts.errors.invalidBeerName
  return isSameBeer(right, disputed) ? texts.wrongBeer.same : undefined
}

type SentProps = {
  readonly gtin: Gtin
  readonly right: NamedBeer
  readonly onScanAgain: () => void
}

function Sent({ gtin, right, onScanAgain }: SentProps) {
  const { newBeer, wrongBeer } = useTexts()
  const isKnown = right.knownBeer !== null
  return (
    <MessageScreen
      title={isKnown ? wrongBeer.correctedTitle : wrongBeer.notedTitle}
      titleRef={focusOnMount}
      description={isKnown ? wrongBeer.correctedText(right.name) : wrongBeer.notedText}
      picture={
        <ScanPicture icon={Check} capPosition="below">
          <BarcodeCard gtin={gtin} />
        </ScanPicture>
      }
    >
      <ButtonLink to={PATHS.collection}>{newBeer.seeCollection}</ButtonLink>
      <Button variant="ghost" onClick={onScanAgain}>
        {newBeer.scanAnother}
      </Button>
    </MessageScreen>
  )
}

type WrongBeerProps = {
  readonly gtin: Gtin
  readonly beer: DisputedBeer
  readonly onBack: () => void
  readonly onScanAgain: () => void
}

export function WrongBeer({ gtin, beer, onBack, onScanAgain }: WrongBeerProps) {
  const texts = useTexts()
  const { common, wrongBeer } = texts
  const sendRef = useRef<HTMLButtonElement>(null)
  const [right, setRight] = useState(UNNAMED)
  const [isChecked, setIsChecked] = useState(false)
  const dispute = useDispute(gtin)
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
        problem={problemText(dispute.error, texts)}
        sending={dispute.isPending}
        onBack={onBack}
        onSend={send}
      >
        <BeerNameField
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
