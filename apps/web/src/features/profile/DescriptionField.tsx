import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'

const MAXIMUM_LENGTH = 80
const LINES = 3
const LINE_BREAKS = /[\r\n]+/g

type DescriptionFieldProps = {
  readonly value: string
  readonly onChange: (description: string) => void
}

export function DescriptionField({ value, onChange }: DescriptionFieldProps) {
  const { editProfile } = useTexts()
  return (
    <Field label={editProfile.description} aside={editProfile.length(value.length, MAXIMUM_LENGTH)}>
      {(control) => (
        <textarea
          {...control}
          name="description"
          rows={LINES}
          maxLength={MAXIMUM_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value.replaceAll(LINE_BREAKS, ' '))}
        />
      )}
    </Field>
  )
}
