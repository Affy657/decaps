import { problemText } from '@/shared/api/problem'
import { Field } from '@/shared/components/Field/Field'
import { useTexts } from '@/shared/i18n/useTexts'
import { isAboutUsername } from './usernameProblem'

type UsernameFieldProps = {
  readonly value: string
  readonly error: Error | null
  readonly onChange: (username: string) => void
}

export function UsernameField({ value, error, onChange }: UsernameFieldProps) {
  const texts = useTexts()
  return (
    <Field
      label={texts.newProfile.username}
      hint={texts.newProfile.usernameHint}
      error={isAboutUsername(error) ? problemText(error, texts) : undefined}
    >
      {(control) => (
        <input
          {...control}
          type="text"
          name="username"
          autoComplete="username"
          autoCapitalize="words"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </Field>
  )
}
