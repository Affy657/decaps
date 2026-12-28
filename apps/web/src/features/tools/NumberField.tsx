import { useState } from 'react'
import { Field } from '@/shared/components/Field/Field'

type NumberFieldProps = {
  readonly label: string
  readonly value: string
  readonly problem: string
  readonly isNeeded?: boolean
  readonly read: (typed: string) => number | null
  readonly onChange: (typed: string) => void
}

export function NumberField({
  label,
  value,
  problem,
  isNeeded = false,
  read,
  onChange,
}: NumberFieldProps) {
  const [isLeft, setIsLeft] = useState(false)
  const isAnswered = isNeeded || (isLeft && value.trim() !== '')
  const isRefused = isAnswered && read(value) === null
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
          onBlur={() => setIsLeft(true)}
          onChange={(event) => {
            setIsLeft(false)
            onChange(event.target.value)
          }}
        />
      )}
    </Field>
  )
}
