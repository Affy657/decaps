import { useId, useState } from 'react'
import { AbuseWarning } from '@/features/beers/AbuseWarning'
import { problemText } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import { areStrikesKnown, rememberStrikes } from '@/shared/strikesKnown'
import { changeIn } from './beerChange'
import type { AwaitedField } from './collectedBeer'
import { FactField } from './FactField'
import styles from './FactSheet.module.css'
import { useSuggestChange } from './useSuggestChange'

type FactSheetProps = {
  readonly beerId: string
  readonly field: AwaitedField
  readonly open: boolean
  readonly onClose: () => void
  readonly onClosed: () => void
  readonly onSent: () => void
}

export function FactSheet({ beerId, field, open, onClose, onClosed, onSent }: FactSheetProps) {
  const texts = useTexts()
  const { missingInfo, suggestChange, common } = texts
  const formId = useId()
  const [typed, setTyped] = useState('')
  const [isChecked, setIsChecked] = useState(false)
  const [isWarned, setIsWarned] = useState(false)
  const suggestion = useSuggestChange(beerId)
  const change = changeIn({ field, typed })
  const refused = problemText(suggestion.error, texts)

  const type = (latest: string) => {
    if (suggestion.isPending) return
    setTyped(latest)
    setIsChecked(false)
    suggestion.reset()
  }
  const send = () => {
    rememberStrikes()
    setIsWarned(false)
    if (change === null) return
    suggestion.mutate([change], {
      onSuccess: () => {
        vibrate('success')
        onSent()
        onClose()
      },
      onError: () => vibrate('refused'),
    })
  }
  const check = () => {
    if (suggestion.isPending) return
    setIsChecked(true)
    if (change === null) vibrate('refused')
    else if (areStrikesKnown()) send()
    else setIsWarned(true)
  }
  const close = () => {
    if (!suggestion.isPending) onClose()
  }
  return (
    <>
      <Sheet
        open={open}
        title={missingInfo.question[field]}
        closeLabel={common.close}
        onClose={close}
        onClosed={onClosed}
        footer={
          <Button type="submit" form={formId} fullWidth loading={suggestion.isPending}>
            {common.send}
          </Button>
        }
      >
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            check()
          }}
        >
          <FactField
            draft={{ field, typed }}
            label={suggestChange.fields[field]}
            problem={isChecked && change === null ? suggestChange.invalid[field] : undefined}
            readOnly={suggestion.isPending}
            onType={type}
          />
          {refused !== undefined && (
            <p role="alert" className={styles.problem}>
              {refused}
            </p>
          )}
        </form>
      </Sheet>
      <AbuseWarning
        open={isWarned}
        text={suggestChange.abuse}
        onSend={send}
        onClose={() => setIsWarned(false)}
      />
    </>
  )
}
