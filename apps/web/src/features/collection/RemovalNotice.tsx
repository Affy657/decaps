import { clsx } from 'clsx'
import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Removal } from './collectionChanges'
import { formatInSentence } from './formatName'
import styles from './Notice.module.css'
import { timeLeftToUndo } from './undoTime'
import { useCollection } from './useCollection'
import { useLastRemoval } from './useRemoval'

type UndoNoticeProps = {
  readonly removal: Removal
  readonly onUndo: () => void
}

function useRemovalText({ beer, format, levelBefore }: Removal): string {
  const texts = useTexts()
  const level = useCollection().collection?.progress.level
  const removed =
    format === null
      ? texts.removal.beerRemoved(beer.name)
      : texts.removal.formatRemoved(formatInSentence(format, texts))
  const hasLostLevel = level !== undefined && levelBefore !== null && level < levelBefore
  return hasLostLevel ? `${removed}. ${texts.removal.levelLost(level)}` : removed
}

function UndoNotice({ removal, onUndo }: UndoNoticeProps) {
  const texts = useTexts()
  const text = useRemovalText(removal)
  const [timeLeft, setTimeLeft] = useState(() => timeLeftToUndo(removal))
  useEffect(() => {
    const timer = setTimeout(() => setTimeLeft(0), timeLeft)
    return () => clearTimeout(timer)
  }, [timeLeft])
  if (timeLeft === 0) return null
  return (
    <div role="status" className={clsx(styles.notice, styles.removal)}>
      <Trash2 className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>{text}</p>
      <button type="button" className={styles.action} onClick={onUndo}>
        {texts.removal.undo}
      </button>
      <span
        className={styles.timeLeft}
        style={{ '--undo-time': `${timeLeft}ms` }}
        aria-hidden="true"
      />
    </div>
  )
}

type RemovalNoticeProps = {
  readonly onUndone: () => void
}

export function RemovalNotice({ onUndone }: RemovalNoticeProps) {
  const last = useLastRemoval()
  if (last === null) return null
  const { removal, submittedAt, undo } = last
  const undoAndLeave = () => {
    undo()
    onUndone()
  }
  return <UndoNotice key={submittedAt} removal={removal} onUndo={undoAndLeave} />
}
