import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import { useRef, useState, type Ref, type SubmitEvent } from 'react'
import type { BeerSuggestion } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { Field } from '@/shared/components/Field/Field'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { FORMAT_KINDS, volumeOf, type BeerFormat } from '@/shared/domain/format'
import { printedCode, type Gtin } from '@/shared/domain/gtin'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CheckEntry.module.css'
import type { Draft } from './draft'
import { Suggestions } from './Suggestions'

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
          {format !== null && (
            <>
              <FormatIcon format={format} />
              <span className={styles.chosen}>{chosen}</span>
            </>
          )}
          <span className={styles.change}>{action}</span>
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
  const isNameMissing = isChecked && draft.name.trim() === ''

  const send = (event: SubmitEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (!sending) onSend()
  }
  const choose = ({ id, name }: BeerSuggestion) => {
    onChange({ ...draft, name, knownBeer: id })
    formatRef.current?.focus()
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={identify.checkTitle}
        titleRef={focusOnMount}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={identify.retakePhoto}
            variant="highlighted"
            onClick={onRetakePhoto}
          />
        }
      />
      <div className={styles.photo}>
        <div role="img" aria-label={identify.photo}>
          <CrimpedFrame photo={photoAddress} />
        </div>
        <div>
          <p>{identify.checkText}</p>
          <p className={styles.code}>{identify.code(printedCode(gtin))}</p>
        </div>
      </div>
      <div className={styles.foam} data-surface="light">
        <FoamEdge />
        <form className={styles.form} noValidate onSubmit={send}>
          <div>
            <Field
              label={identify.name}
              hint={draft.knownBeer === null ? identify.nameHint : identify.knownBeer}
              error={isNameMissing ? texts.errors.invalidBeerName : problem.name}
            >
              {(control) => (
                <input
                  {...control}
                  type="text"
                  name="beer"
                  autoComplete="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  maxLength={80}
                  readOnly={sending}
                  value={draft.name}
                  onChange={(event) =>
                    onChange({ ...draft, name: event.target.value, knownBeer: null })
                  }
                />
              )}
            </Field>
            {draft.knownBeer === null && <Suggestions typed={draft.name} onChoose={choose} />}
          </div>
          <FormatRow
            ref={formatRef}
            format={draft.format}
            isMissing={isChecked && draft.format === null}
            onChoose={onChooseFormat}
          />
          {problem.general !== undefined && (
            <p role="alert" className={styles.problem}>
              {problem.general}
            </p>
          )}
          <Button type="submit" fullWidth loading={sending} className={styles.send}>
            {identify.add}
          </Button>
        </form>
      </div>
    </div>
  )
}
