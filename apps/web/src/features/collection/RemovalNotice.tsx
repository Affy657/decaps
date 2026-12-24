import { clsx } from 'clsx'
import { Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { volumeOf } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Notice.module.css'
import { useLastRemoval } from './useRemoval'

const UNDO_TIME_MS = 6000

type UndoNoticeProps = {
  readonly text: string
  readonly onUndo: () => void
}

function UndoNotice({ text, onUndo }: UndoNoticeProps) {
  const texts = useTexts()
  const [isOver, setIsOver] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setIsOver(true), UNDO_TIME_MS)
    return () => clearTimeout(timer)
  }, [])
  if (isOver) return null
  return (
    <div role="status" className={clsx(styles.notice, styles.removal)}>
      <Trash2 className={styles.icon} aria-hidden="true" />
      <p className={styles.text}>{text}</p>
      <button type="button" className={styles.action} onClick={onUndo}>
        {texts.removal.undo}
      </button>
      <span
        className={styles.timeLeft}
        style={{ '--undo-time': `${UNDO_TIME_MS}ms` }}
        aria-hidden="true"
      />
    </div>
  )
}

export function RemovalNotice() {
  const texts = useTexts()
  const removal = useLastRemoval()
  if (removal === null) return null
  const { beer, format, submittedAt, undo } = removal
  const text =
    format === null
      ? texts.removal.beerRemoved(beer.name)
      : texts.removal.formatRemoved(texts.beer.volume(volumeOf(format)))
  return <UndoNotice key={submittedAt} text={text} onUndo={undo} />
}
