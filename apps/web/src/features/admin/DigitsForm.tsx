import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { focusOnMount } from '@/shared/focusOnMount'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import styles from './SecondCheck.module.css'
import { useCodeProblem } from './useCodeProblem'

const CODE_LENGTH = 6
const NOT_DIGITS = /\D/g

export type CodeRequest = { readonly isPending: boolean; readonly error: Error | null }

type DigitsFormProps = {
  readonly submitLabel: string
  readonly request: CodeRequest
  readonly onSubmit: (code: string) => void
  readonly focused?: boolean
  readonly children?: ReactNode
}

export function DigitsForm({
  submitLabel,
  request,
  onSubmit,
  focused = false,
  children,
}: DigitsFormProps) {
  const { secondCheck } = usePageTexts()
  const problem = useCodeProblem(request.error)
  const [code, setCode] = useState('')

  const send = (digits: string) => {
    if (!request.isPending) onSubmit(digits)
  }
  const type = (text: string) => {
    const digits = text.replaceAll(NOT_DIGITS, '').slice(0, CODE_LENGTH)
    setCode(digits)
    if (digits.length === CODE_LENGTH && digits !== code) send(digits)
  }
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    send(code)
  }

  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <Field label={secondCheck.code} error={problem}>
        {(control) => (
          <input
            {...control}
            ref={focused ? focusOnMount : undefined}
            type="text"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(event) => type(event.target.value)}
          />
        )}
      </Field>
      <Button type="submit" fullWidth loading={request.isPending}>
        {submitLabel}
      </Button>
      {children}
    </form>
  )
}
