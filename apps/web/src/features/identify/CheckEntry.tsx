import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import { useRef, useState, type Ref } from 'react'
import { BeerForm } from '@/features/beers/BeerForm'
import { ApiError } from '@/shared/api/errors'
import { problemText } from '@/shared/api/problem'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { Field } from '@/shared/components/Field/Field'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { isBeerName } from '@/shared/domain/beer'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { printedCode, type Gtin } from '@/shared/domain/gtin'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerNameField } from './BeerNameField'
import styles from './CheckEntry.module.css'
import type { Draft } from './draft'

type CheckEntryProps = {
  readonly gtin: Gtin
  readonly photoAddress: string
  readonly draft: Draft
  readonly sending: boolean
  readonly error: Error | null
  readonly onChange: (draft: Draft) => void
  readonly onChooseFormat: () => void
  readonly onRetakePhoto: () => void
  readonly onSend: () => void
}

const NAME_PROBLEMS: ReadonlySet<string | null> = new Set(['invalidBeerName', 'unknownBeer'])

function problemOfEntry(error: Error | null, texts: Texts) {
  const text = problemText(error, texts)
  const isAboutName = error instanceof ApiError && NAME_PROBLEMS.has(error.code)
  return isAboutName ? { name: text } : { general: text }
}

function FormatRow({
  ref,
  format,
  isMissing,
  onChoose,
}: {
  readonly ref: Ref<HTMLButtonElement>
  readonly format: BeerFormat | null
  readonly isMissing: boolean
  readonly onChoose: () => void
}) {
  const { beer, identify } = useTexts()
  const chosen =
    format === null
      ? ''
      : `${beer.formatKinds[FORMAT_KINDS[format]]} ${beer.volume(volumeOf(format))}`
  const action = format === null ? identify.chooseFormat : identify.changeFormat
  return (
    <Field label={identify.format} error={isMissing ? identify.formatMissing : undefined}>
      {({ id, className, 'aria-describedby': describedBy }) => (
        <button
          ref={ref}
          id={id}
          type="button"
          className={clsx(className, styles.format, isMissing && styles.missing)}
          aria-label={[identify.format, chosen, action].filter(Boolean).join(' ')}
          aria-describedby={describedBy}
          onClick={onChoose}
        >
          {format !== null && <FormatIcon format={format} />}
          <span className={styles.chosen}>{format === null ? action : chosen}</span>
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </button>
      )}
    </Field>
  )
}

export function CheckEntry({
  gtin,
  photoAddress,
  draft,
  sending,
  error,
  onChange,
  onChooseFormat,
  onRetakePhoto,
  onSend,
}: CheckEntryProps) {
  const texts = useTexts()
  const { identify } = texts
  const formatRef = useRef<HTMLButtonElement>(null)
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
        knownHint={identify.knownBeer}
        error={isNameMissing ? texts.errors.invalidBeerName : problem.name}
        readOnly={sending}
        onChange={(beer) => onChange({ ...draft, ...beer })}
        onChosen={() => formatRef.current?.focus()}
      />
      <FormatRow
        ref={formatRef}
        format={draft.format}
        isMissing={isChecked && draft.format === null}
        onChoose={onChooseFormat}
      />
    </BeerForm>
  )
}
