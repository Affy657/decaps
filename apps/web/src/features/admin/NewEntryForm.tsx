import { Check } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Problem } from '@/features/account/Problem'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { BEER_FORMATS, type BeerFormat } from '@/shared/domain/format'
import { readTypedCode } from '@/shared/domain/typedCode'
import { useTexts } from '@/shared/i18n/useTexts'
import pageStyles from './AdminPages.module.css'
import { BeerFields } from './BeerFields'
import { CodeField } from './CodeField'
import { correctionOf, EMPTY_ENTRY, type CorrectionDraft } from './correction'
import styles from './CorrectionForm.module.css'
import { SelectField } from './SelectField'
import { shownCode } from './shownCode'
import { useCreateBeer } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'
import { useFormatName } from './useFormatName'

function MovedCode({ gtin }: { readonly gtin: string }) {
  const { identify } = useTexts()
  const admin = useAdminTexts()
  return (
    <Card>
      <p className={pageStyles.text}>{identify.code(shownCode(gtin))}</p>
      <p>{admin.moveText}</p>
    </Card>
  )
}

type NewEntryFormProps = {
  readonly id: string
  readonly brand: string
  readonly moved: string | null
  readonly onCreated: () => void
}

export function NewEntryForm({ id, brand, moved, onCreated }: NewEntryFormProps) {
  const admin = useAdminTexts()
  const formatName = useFormatName()
  const creation = useCreateBeer(id, moved)
  const [facts, setFacts] = useState<CorrectionDraft>({ ...EMPTY_ENTRY, brand })
  const [digits, setDigits] = useState('')
  const [format, setFormat] = useState<BeerFormat | null>(null)
  const [isRefused, setIsRefused] = useState(false)
  const beer = correctionOf(facts, null)
  const typed = digits === '' ? null : readTypedCode(digits)
  const problem = typed !== null && 'problem' in typed ? typed.problem : null

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    const isComplete = beer !== null && problem === null
    setIsRefused(!isComplete)
    if (!isComplete || creation.isPending) return
    const code = typed !== null && 'gtin' in typed ? { gtin: typed.gtin, format } : null
    creation.mutate({ beer, code }, { onSuccess: onCreated })
  }
  const type = (code: string) => {
    setDigits(code)
    setIsRefused(false)
    creation.reset()
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <BeerFields draft={facts} onChange={setFacts} />
      {moved === null ? (
        <CodeField
          label={admin.codeOnPackage}
          digits={digits}
          problem={isRefused ? problem : null}
          onChange={type}
        />
      ) : (
        <MovedCode gtin={moved} />
      )}
      {digits !== '' && (
        <SelectField
          label={admin.format}
          choices={BEER_FORMATS}
          value={format}
          nameOf={formatName}
          onChange={setFormat}
        />
      )}
      {isRefused && beer === null && (
        <p role="alert" className={styles.hint}>
          {admin.incomplete}
        </p>
      )}
      <Problem error={creation.error} />
      <Button type="submit" fullWidth loading={creation.isPending}>
        <Check className={styles.icon} aria-hidden="true" />
        {admin.createBeer}
      </Button>
    </form>
  )
}
