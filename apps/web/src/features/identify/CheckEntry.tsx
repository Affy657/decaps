import { clsx } from 'clsx'
import { useRef, useState, type Ref } from 'react'
import { BeerForm } from '@/features/beers/BeerForm'
import { FormatField } from '@/features/beers/FormatField'
import { ApiError } from '@/shared/api/errors'
import { problemText } from '@/shared/api/problem'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { isBeerName } from '@/shared/domain/beer'
import { printedCode, type Gtin } from '@/shared/domain/gtin'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { AlcoholFreeField } from './AlcoholFreeField'
import { BeerNameField } from './BeerNameField'
import styles from './CheckEntry.module.css'
import {
  asKind,
  hasNoAlcohol,
  readAlcoholFree,
  renamed,
  withAlcohol,
  withoutAlcohol,
  type Draft,
} from './draft'
import { ExtraNameField } from './ExtraNameField'
import { KindField } from './KindField'
import { LabelFields } from './LabelFields'
import type { AimedContainer } from './photoProblem'

type CheckEntryProps = {
  readonly gtin: Gtin
  readonly photoAddress: string
  readonly backPhotoAddress: string | undefined
  readonly container: AimedContainer
  readonly draft: Draft
  readonly variantRef: Ref<HTMLInputElement>
  readonly isVariantWanted: boolean
  readonly sending: boolean
  readonly error: Error | null
  readonly onChange: (draft: Draft) => void
  readonly onRetakePhotos: () => void
  readonly onSend: () => void
}

const NAME_PROBLEMS: ReadonlySet<string | null> = new Set(['invalidBeerName', 'unknownBeer'])

const WORDS = {
  beer: ({ identify, errors }: Texts) => ({
    add: identify.add,
    aboutReview: identify.aboutReview,
    reviewText: identify.reviewText,
    nameMissing: errors.invalidBeerName,
    codeTaken: errors.codeTaken,
  }),
  energyDrink: ({ extras }: Texts) => ({
    add: extras.add,
    aboutReview: extras.aboutReview,
    reviewText: extras.reviewText,
    nameMissing: extras.nameMissing,
    codeTaken: extras.beerAfterAll,
  }),
} as const

type Words = ReturnType<(typeof WORDS)[Draft['kind']]>

function textOf(error: Error | null, words: Words, texts: Texts) {
  const code = error instanceof ApiError ? error.code : null
  if (code === 'invalidBeerName') return words.nameMissing
  return code === 'codeTaken' ? words.codeTaken : problemText(error, texts)
}

function problemOfEntry(error: Error | null, words: Words, texts: Texts) {
  const text = textOf(error, words, texts)
  const isAboutName = error instanceof ApiError && NAME_PROBLEMS.has(error.code)
  return isAboutName ? { name: text } : { general: text }
}

export function CheckEntry({
  gtin,
  photoAddress,
  backPhotoAddress,
  container,
  draft,
  variantRef,
  isVariantWanted,
  sending,
  error,
  onChange,
  onRetakePhotos,
  onSend,
}: CheckEntryProps) {
  const texts = useTexts()
  const { identify } = texts
  const formatRef = useRef<HTMLFieldSetElement>(null)
  const [isChecked, setIsChecked] = useState(false)
  const isBeer = draft.kind === 'beer'
  const hasBack = backPhotoAddress !== undefined
  const words = WORDS[draft.kind](texts)
  const problem = problemOfEntry(error, words, texts)
  const isNameMissing = isChecked && !isBeerName(draft.name)
  const nameError = isNameMissing ? words.nameMissing : problem.name

  const send = () => {
    setIsChecked(true)
    if (!sending) onSend()
  }

  return (
    <BeerForm
      title={identify.checkTitle}
      backLabel={hasBack ? identify.retakePhotos : identify.retakePhoto}
      sendLabel={words.add}
      picture={
        <div className={clsx(styles.photos, hasBack && styles.bothSides)}>
          <div role="img" aria-label={identify.photo}>
            <CrimpedFrame photo={photoAddress} />
          </div>
          {hasBack && (
            <div role="img" aria-label={identify.backPhoto}>
              <CrimpedFrame photo={backPhotoAddress} />
            </div>
          )}
        </div>
      }
      intro={
        <>
          <p className={styles.code}>{identify.code(printedCode(gtin))}</p>
          <WithInfo info={{ title: words.aboutReview, text: words.reviewText }}>
            <p className={styles.code}>{identify.reviewed}</p>
          </WithInfo>
        </>
      }
      problem={problem.general}
      sending={sending}
      onBack={onRetakePhotos}
      onSend={send}
    >
      <KindField
        kind={draft.kind}
        readOnly={sending}
        onChange={(kind) => onChange(asKind(draft, kind))}
      />
      {isBeer ? (
        <>
          <BeerNameField
            gtin={gtin}
            beer={draft}
            alcoholFree={readAlcoholFree(draft)}
            knownHint={identify.knownBeer}
            error={nameError}
            readOnly={sending}
            onChange={(beer) => onChange(renamed(draft, beer))}
            onChosen={() => formatRef.current?.focus()}
          />
          <AlcoholFreeField
            on={hasNoAlcohol(draft)}
            onChange={(isFree) => onChange(isFree ? withoutAlcohol(draft) : withAlcohol(draft))}
          />
        </>
      ) : (
        <ExtraNameField
          name={draft.name}
          error={nameError}
          readOnly={sending}
          onChange={(name) => onChange({ ...draft, name })}
        />
      )}
      {isBeer && draft.knownBeer === null && (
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
        key={draft.kind}
        startsWith={container}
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
