import type { Ref } from 'react'
import { Field } from '@/shared/components/Field/Field'
import type { BeerFormat, ContainerKind } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FormatField.module.css'
import { FormatPicker } from './FormatPicker'

type FormatFieldProps = {
  readonly label: string
  readonly fieldsetRef: Ref<HTMLFieldSetElement>
  readonly format: BeerFormat | null
  readonly startsWith?: ContainerKind
  readonly isChecked: boolean
  readonly readOnly?: boolean
  readonly onChange: (format: BeerFormat | null) => void
}

export function FormatField({
  label,
  fieldsetRef,
  format,
  startsWith = 'bottle',
  isChecked,
  readOnly = false,
  onChange,
}: FormatFieldProps) {
  const { identify } = useTexts()
  return (
    <Field label={label} error={isChecked && format === null ? identify.formatMissing : undefined}>
      {({ id, 'aria-describedby': describedBy }) => (
        <fieldset
          ref={fieldsetRef}
          id={id}
          className={styles.format}
          aria-label={label}
          aria-describedby={describedBy}
          tabIndex={-1}
        >
          <FormatPicker
            format={format}
            startsWith={startsWith}
            readOnly={readOnly}
            onChange={onChange}
          />
        </fieldset>
      )}
    </Field>
  )
}
