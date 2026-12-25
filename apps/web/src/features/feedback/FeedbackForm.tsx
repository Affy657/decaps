import { Lightbulb, MessageCircle, TriangleAlert } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Problem } from '@/features/account/Problem'
import { Screen } from '@/features/friends/Screen'
import { UnsavedChanges } from '@/features/profile/UnsavedChanges'
import { useUnsavedChanges } from '@/features/profile/useUnsavedChanges'
import type { FeedbackKind } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ChoiceCard } from '@/shared/components/ChoiceCard/ChoiceCard'
import { Field } from '@/shared/components/Field/Field'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FeedbackForm.module.css'
import type { useSendFeedback } from './useSendFeedback'

const MAXIMUM_LENGTH = 1000
const LINES = 6
const KINDS = ['idea', 'problem', 'other'] as const
const ICONS = { idea: Lightbulb, problem: TriangleAlert, other: MessageCircle }

type FeedbackFormProps = {
  readonly sending: ReturnType<typeof useSendFeedback>
  readonly onBack: () => void
}

export function FeedbackForm({ sending, onBack }: FeedbackFormProps) {
  const { common, memberFeedback } = useTexts()
  const group = useId()
  const textarea = useRef<HTMLTextAreaElement>(null)
  const [kind, setKind] = useState<FeedbackKind>('idea')
  const [typed, setTyped] = useState('')
  const [isChecked, setIsChecked] = useState(false)
  const text = typed.trim()
  const { blocker } = useUnsavedChanges(text !== '' && !sending.isSuccess)

  const send = () => {
    if (sending.isPending) return
    setIsChecked(true)
    if (text === '') textarea.current?.focus()
    else sending.mutate({ kind, text })
  }

  return (
    <Screen
      title={memberFeedback.title}
      titleRef={focusOnMount}
      info={{ ariaLabel: common.about(memberFeedback.title), text: memberFeedback.intro }}
      onBack={onBack}
    >
      <FoamPanel>
        <form
          className={styles.form}
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <fieldset className={styles.kinds}>
            <legend className={styles.legend}>{memberFeedback.kind}</legend>
            {KINDS.map((choice) => (
              <ChoiceCard
                key={choice}
                icon={ICONS[choice]}
                group={group}
                chosen={choice === kind}
                onChoose={() => setKind(choice)}
              >
                {memberFeedback.kinds[choice]}
              </ChoiceCard>
            ))}
          </fieldset>
          <Field
            label={memberFeedback.text}
            aside={memberFeedback.length(typed.length, MAXIMUM_LENGTH)}
            error={isChecked && text === '' ? memberFeedback.missing : undefined}
          >
            {(control) => (
              <textarea
                {...control}
                ref={textarea}
                name="feedback"
                placeholder={memberFeedback.hints[kind]}
                rows={LINES}
                maxLength={MAXIMUM_LENGTH}
                readOnly={sending.isPending}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
              />
            )}
          </Field>
          <Problem error={sending.error} />
          <Button type="submit" fullWidth loading={sending.isPending}>
            {common.send}
          </Button>
        </form>
      </FoamPanel>
      <UnsavedChanges blocker={blocker} />
    </Screen>
  )
}
