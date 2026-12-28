import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'
import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './SelectField.module.css'

type SelectFieldProps<Choice extends string> = {
  readonly label: string
  readonly choices: readonly Choice[]
  readonly value: Choice | null
  readonly noneLabel?: string
  readonly nameOf: (choice: Choice) => string
  readonly onChange: (choice: Choice | null) => void
}

export function SelectField<Choice extends string>(props: SelectFieldProps<Choice>) {
  const { admin } = useTexts()
  const { label, choices, value, noneLabel = admin.unknown, nameOf, onChange } = props
  const choose = (chosen: string) => onChange(choices.find((choice) => choice === chosen) ?? null)
  return (
    <Field label={label}>
      {({ className, ...control }) => (
        <span className={styles.frame}>
          <select
            {...control}
            className={clsx(className, styles.select)}
            value={value ?? ''}
            onChange={(event) => choose(event.target.value)}
          >
            <option value="">{noneLabel}</option>
            {choices.map((choice) => (
              <option key={choice} value={choice}>
                {nameOf(choice)}
              </option>
            ))}
          </select>
          <ChevronDown className={styles.icon} aria-hidden="true" />
        </span>
      )}
    </Field>
  )
}
