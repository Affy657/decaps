import { Field } from '@/shared/components/Field/Field'

type NumberFieldProps = {
  readonly label: string
  readonly value: string
  readonly problem: string
  readonly read: (typed: string) => number | null
  readonly onChange: (typed: string) => void
}

export function NumberField({ label, value, problem, read, onChange }: NumberFieldProps) {
  const isRefused = value.trim() !== '' && read(value) === null
  return (
    <Field label={label} error={isRefused ? problem : undefined}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={8}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  )
}
