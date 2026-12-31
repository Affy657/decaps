import type { Ref } from 'react'
import { Field } from '@/shared/components/Field/Field'
import { LONGEST_BEER_NAME } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'
import { isBlank, isStrength, type Label } from './draft'
import styles from './LabelFields.module.css'

const LONGEST_STRENGTH = 8

type LabelFieldsProps = {
  readonly label: Label
  readonly variantRef: Ref<HTMLInputElement>
  readonly isVariantWanted: boolean
  readonly isChecked: boolean
  readonly readOnly: boolean
  readonly onChange: (changed: Partial<Label>) => void
}

export function LabelFields({
  label,
  variantRef,
  isVariantWanted,
  isChecked,
  readOnly,
  onChange,
}: LabelFieldsProps) {
  const { identify } = useTexts()
  const isRefused = isChecked && !isStrength(label.strength)
  return (
    <fieldset className={styles.label}>
      <legend className={styles.legend}>{identify.onLabel}</legend>
      <div className={styles.pair}>
        <Field
          label={identify.variant}
          aside={identify.optional}
          hint={isVariantWanted && isBlank(label.variant) ? identify.variantWanted : undefined}
        >
          {(control) => (
            <input
              {...control}
              ref={variantRef}
              type="text"
              placeholder={identify.variantExample}
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              maxLength={LONGEST_BEER_NAME}
              readOnly={readOnly}
              value={label.variant}
              onChange={({ target }) => onChange({ variant: target.value })}
            />
          )}
        </Field>
        <Field
          label={identify.strength}
          aside={identify.optional}
          error={isRefused ? identify.invalidStrength : undefined}
        >
          {(control) => (
            <input
              {...control}
              type="text"
              inputMode="decimal"
              placeholder={identify.strengthExample}
              autoComplete="off"
              maxLength={LONGEST_STRENGTH}
              readOnly={readOnly}
              value={label.strength}
              onChange={({ target }) => onChange({ strength: target.value })}
            />
          )}
        </Field>
      </div>
      <Field label={identify.origin} aside={identify.optional}>
        {(control) => (
          <input
            {...control}
            type="text"
            placeholder={identify.originExample}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            maxLength={LONGEST_BEER_NAME}
            readOnly={readOnly}
            value={label.origin}
            onChange={({ target }) => onChange({ origin: target.value })}
          />
        )}
      </Field>
    </fieldset>
  )
}
