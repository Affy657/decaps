import { clsx } from 'clsx'
import { PartyPopper } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import rowStyles from './CardRow.module.css'
import type { AwaitedField } from './collectedBeer'
import styles from './FactQuestion.module.css'
import { FactSheet } from './FactSheet'

function showOnMount(element: HTMLElement | null): void {
  element?.focus({ preventScroll: true })
  element?.scrollIntoView({ block: 'center' })
}

type FactQuestionProps = {
  readonly beerId: string
  readonly children: (ask: (field: AwaitedField) => void, isAnswered: boolean) => ReactNode
}

export function FactQuestion({ beerId, children }: FactQuestionProps) {
  const { missingInfo } = useTexts()
  const [asked, setAsked] = useState<AwaitedField | null>(null)
  const [isAsking, setIsAsking] = useState(false)
  const [isClosed, setIsClosed] = useState(true)
  const [isAnswered, setIsAnswered] = useState(false)
  const ask = (field: AwaitedField) => {
    setAsked(field)
    setIsAsking(true)
    setIsClosed(false)
    setIsAnswered(false)
  }
  return (
    <>
      {children(ask, isAnswered)}
      {isAnswered && isClosed && (
        <p ref={showOnMount} tabIndex={-1} className={clsx(rowStyles.row, styles.thanks)}>
          <PartyPopper className={styles.icon} aria-hidden="true" />
          {missingInfo.thanks}
        </p>
      )}
      {asked !== null && (
        <FactSheet
          key={asked}
          beerId={beerId}
          field={asked}
          open={isAsking}
          onClose={() => setIsAsking(false)}
          onClosed={() => setIsClosed(true)}
          onSent={() => setIsAnswered(true)}
        />
      )}
    </>
  )
}
