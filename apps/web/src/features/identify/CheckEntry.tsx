import { useRef, useState, type Ref } from 'react'
import { BeerForm } from '@/features/beers/BeerForm'
import { FormatField } from '@/features/beers/FormatField'
import { ApiError } from '@/shared/api/errors'
import { problemText } from '@/shared/api/problem'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { isBeerName } from '@/shared/domain/beer'
import { printedCode, type Gtin } from '@/shared/domain/gtin'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { AlcoholFreeField } from './AlcoholFreeField'
import { BeerNameField } from './BeerNameField'
import styles from './CheckEntry.module.css'
import {
  hasNoAlcohol,
  readAlcoholFree,
  renamed,
  withAlcohol,
  withoutAlcohol,
  type Draft,
} from './draft'
import { LabelFields } from './LabelFields'

type CheckEntryProps = {
  readonly gtin: Gtin
  readonly photoAddress: string
  readonly draft: Draft
  readonly variantRef: Ref<HTMLInputElement>
  readonly isVariantWanted: boolean
  readonly sending: boolean
  readonly error: Error | null
  readonly onChange: (draft: Draft) => void
  readonly onRetakePhoto: () => void
  readonly onSend: () => void
}

const NAME_PROBLEMS: ReadonlySet<string | null> = new Set(['invalidBeerName', 'unknownBeer'])

function problemOfEntry(error: Error | null, texts: Texts) {
  const text = problemText(error, texts)
  const isAboutName = error instanceof ApiError && NAME_PROBLEMS.has(error.code)
  return isAboutName ? { name: text } : { general: text }
}

export function CheckEntry({
  gtin,
  photoAddress,
  draft,
  variantRef,
  isVariantWanted,
  sending,
  error,
  onChange,
  onRetakePhoto,
  onSend,
}: CheckEntryProps) {
  const texts = useTexts()
  const { identify } = texts
  const formatRef = useRef<HTMLFieldSetElement>(null)
  const [isChecked, setIsChecked] = useState(false)
  const problem = problemOfEntry(error, texts)
  const isNameMissing = isChecked && !isBeerName(draft.name)

  const send = () => {
    setIsChecked(true)
    if (!sending) onSend()
  }

  return (
    <BeerForm
      title={identify.checkTitle}
      backLabel={identify.retakePhoto}
      sendLabel={identify.add}
      picture={
        <div role="img" aria-label={identify.photo}>
          <CrimpedFrame photo={photoAddress} />
        </div>
      }
      intro={
        <>
          <p className={styles.code}>{identify.code(printedCode(gtin))}</p>
          <InfoBubble ariaLabel={identify.aboutReview} text={identify.reviewText}>
            <p className={styles.code}>{identify.reviewed}</p>
          </InfoBubble>
        </>
      }
      problem={problem.general}
      sending={sending}
      onBack={onRetakePhoto}
      onSend={send}
    >
      <BeerNameField
        beer={draft}
        alcoholFree={readAlcoholFree(draft)}
        knownHint={identify.knownBeer}
        error={isNameMissing ? texts.errors.invalidBeerName : problem.name}
        readOnly={sending}
        onChange={(beer) => onChange(renamed(draft, beer))}
        onChosen={() => formatRef.current?.focus()}
      />
      <AlcoholFreeField
        on={hasNoAlcohol(draft)}
        onChange={(isFree) => onChange(isFree ? withoutAlcohol(draft) : withAlcohol(draft))}
      />
      {draft.knownBeer === null && (
        <LabelFields
          label={draft}
          variantRef={variantRef}
          isVariantWanted={isVariantWanted}
          isChecked={isChecked}
          readOnly={sending}
          onChange={(label) => onChange({ ...draft, ...label })}
        />
      )}
      <FormatField
        label={identify.format}
        fieldsetRef={formatRef}
        format={draft.format}
        isChecked={isChecked}
        readOnly={sending}
        onChange={(format) => onChange({ ...draft, format })}
      />
    </BeerForm>
  )
}
