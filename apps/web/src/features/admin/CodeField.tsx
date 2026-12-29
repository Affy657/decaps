import { Field } from '@/shared/components/Field/Field'
import { onlyDigits, type TypingProblem } from '@/shared/domain/typedCode'
import { useTexts } from '@/shared/i18n/useTexts'
import { useAdminTexts } from './useAdminTexts'

export type CodeProblem = TypingProblem | 'sameCode'

type CodeFieldProps = {
  readonly label: string
  readonly digits: string
  readonly problem: CodeProblem | null
  readonly onChange: (digits: string) => void
}

export function CodeField({ label, digits, problem, onChange }: CodeFieldProps) {
  const { errors, typeCode } = useTexts()
  const { sameCode } = useAdminTexts()
  const problems = { wrongLength: typeCode.wrongLength, wrongCode: errors.invalidGtin, sameCode }
  return (
    <Field label={label} error={problem === null ? undefined : problems[problem]}>
      {(control) => (
        <input
          {...control}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={digits}
          onChange={(event) => onChange(onlyDigits(event.target.value))}
        />
      )}
    </Field>
  )
}
