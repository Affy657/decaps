import { Field } from '@/shared/components/Field/Field'
import { BEER_STYLES, LONGEST_BEER_NAME } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerColorChoice } from './BeerColorChoice'
import { capitalized } from '@/shared/capitalized'
import type { CorrectionDraft } from './correction'
import styles from './CorrectionForm.module.css'
import { SelectField } from './SelectField'
import { useAdminTexts } from './useAdminTexts'

type BeerFieldsProps = {
  readonly draft: CorrectionDraft
  readonly onChange: (draft: CorrectionDraft) => void
}

type TypedFact = 'brand' | 'variant' | 'strength'

export function BeerFields({ draft, onChange }: BeerFieldsProps) {
  const { beer } = useTexts()
  const admin = useAdminTexts()

  const typed = (fact: TypedFact, inputMode?: 'decimal') => (
    <Field label={admin[fact]}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          maxLength={LONGEST_BEER_NAME}
          value={draft[fact]}
          onChange={(event) => onChange({ ...draft, [fact]: event.target.value })}
        />
      )}
    </Field>
  )

  return (
    <>
      <div className={styles.pair}>
        {typed('brand')}
        {typed('variant')}
      </div>
      <div className={styles.pair}>
        <SelectField
          label={admin.style}
          choices={BEER_STYLES}
          value={draft.style}
          nameOf={(style) => capitalized(beer.styles[style])}
          onChange={(style) => onChange({ ...draft, style })}
        />
        {typed('strength', 'decimal')}
      </div>
      <BeerColorChoice value={draft.color} onChange={(color) => onChange({ ...draft, color })} />
    </>
  )
}
