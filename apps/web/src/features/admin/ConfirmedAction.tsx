import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Problem } from '@/features/account/Problem'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ConfirmedAction.module.css'

type ConfirmedActionProps = {
  readonly texts: {
    readonly action: string
    readonly question: string
    readonly text: string
    readonly keep: string
  }
  readonly change: Pick<UseMutationResult, 'error' | 'isPending' | 'reset'>
  readonly variant: 'danger' | 'ghostDanger' | 'ghost'
  readonly icon?: ReactNode
  readonly disabled?: boolean
  readonly onConfirm: () => void
  readonly children?: ReactNode
}

export function ConfirmedAction(props: ConfirmedActionProps) {
  const { texts, change, variant, icon, disabled = false, onConfirm, children } = props
  const { common } = useTexts()
  const [asking, setAsking] = useState(false)

  const keep = () => {
    if (change.isPending) return
    setAsking(false)
    change.reset()
  }

  return (
    <>
      <Button variant={variant} fullWidth={variant === 'danger'} onClick={() => setAsking(true)}>
        {icon}
        {texts.action}
      </Button>
      <Sheet open={asking} title={texts.question} closeLabel={common.close} onClose={keep}>
        <div className={styles.choice}>
          <p>{texts.text}</p>
          {children}
          <Problem error={change.error} />
          <Button
            variant={variant === 'ghost' ? 'primary' : 'danger'}
            fullWidth
            loading={change.isPending}
            disabled={disabled}
            onClick={onConfirm}
          >
            {texts.action}
          </Button>
          <Button variant="secondary" fullWidth disabled={change.isPending} onClick={keep}>
            {texts.keep}
          </Button>
        </div>
      </Sheet>
    </>
  )
}
