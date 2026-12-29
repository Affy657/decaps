import { Field } from '@/shared/components/Field/Field'
import { LONGEST_BEER_NAME } from '@/shared/domain/beer'
import { useTexts } from '@/shared/i18n/useTexts'

type ExtraNameFieldProps = {
  readonly name: string
  readonly error: string | undefined
  readonly readOnly: boolean
  readonly onChange: (name: string) => void
}

export function ExtraNameField({ name, error, readOnly, onChange }: ExtraNameFieldProps) {
  const { extras } = useTexts()
  return (
    <Field label={extras.name} error={error}>
      {(control) => (
        <input
          {...control}
          type="text"
          name="extra"
          placeholder={extras.nameExample}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          maxLength={LONGEST_BEER_NAME}
          readOnly={readOnly}
          value={name}
          onChange={({ target }) => onChange(target.value)}
        />
      )}
    </Field>
  )
}
