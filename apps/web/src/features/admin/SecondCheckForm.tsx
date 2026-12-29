import { useState, type SubmitEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { focusOnMount } from '@/shared/focusOnMount'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { DigitsForm, type CodeRequest } from './DigitsForm'
import styles from './SecondCheck.module.css'
import { useCodeProblem } from './useCodeProblem'
import { usePassSecondCheck } from './useSecondCheck'

const RECOVERY_CODE_LENGTH = 11

type RecoveryFormProps = {
  readonly submitLabel: string
  readonly request: CodeRequest
  readonly onSubmit: (code: string) => void
  readonly onUseApp: () => void
}

function RecoveryForm({ submitLabel, request, onSubmit, onUseApp }: RecoveryFormProps) {
  const { secondCheck } = usePageTexts()
  const problem = useCodeProblem(request.error)
  const [code, setCode] = useState('')
  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (!request.isPending) onSubmit(code)
  }
  return (
    <form className={styles.form} noValidate onSubmit={submit}>
      <Field label={secondCheck.recoveryCode} error={problem}>
        {(control) => (
          <input
            {...control}
            ref={focusOnMount}
            type="text"
            name="recovery-code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={RECOVERY_CODE_LENGTH}
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
        )}
      </Field>
      <Button type="submit" fullWidth loading={request.isPending}>
        {submitLabel}
      </Button>
      <Button variant="ghost" onClick={onUseApp}>
        {secondCheck.useApp}
      </Button>
    </form>
  )
}

type SecondCheckFormProps = {
  readonly submitLabel: string
  readonly onPassed?: () => void
}

export function SecondCheckForm({ submitLabel, onPassed }: SecondCheckFormProps) {
  const { secondCheck } = usePageTexts()
  const passing = usePassSecondCheck()
  const [isPhoneLost, setIsPhoneLost] = useState(false)
  const pass = (code: string) => passing.mutate(code, { onSuccess: () => onPassed?.() })
  const change = (isLost: boolean) => {
    passing.reset()
    setIsPhoneLost(isLost)
  }
  const form = { submitLabel, request: passing, onSubmit: pass }
  if (isPhoneLost) return <RecoveryForm {...form} onUseApp={() => change(false)} />
  return (
    <DigitsForm {...form} focused>
      <Button variant="ghost" onClick={() => change(true)}>
        {secondCheck.useRecovery}
      </Button>
    </DigitsForm>
  )
}
