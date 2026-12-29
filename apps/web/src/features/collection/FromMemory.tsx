import { clsx } from 'clsx'
import { RotateCw, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { problemTitle, type Problem } from '@/shared/api/problem'
import { findNetwork } from '@/shared/api/findNetwork'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Notice.module.css'

type FromMemoryProps = {
  readonly problem: Problem
  readonly readAt: number
  readonly onRetry: () => void
}

export function FromMemory({ problem, readAt, onRetry }: FromMemoryProps) {
  const texts = useTexts()
  const [now, setNow] = useState(() => new Date())
  const retry = () => {
    setNow(new Date())
    void findNetwork()
    onRetry()
  }
  return (
    <output className={clsx(styles.notice, styles.memory)}>
      <WifiOff className={styles.icon} aria-hidden="true" />
      <span className={styles.text}>
        {problemTitle(problem, texts)}
        <span className={styles.detail}>{texts.collection.fromMemory(new Date(readAt), now)}</span>
      </span>
      <button
        type="button"
        className={styles.action}
        aria-label={texts.common.retry}
        onClick={retry}
      >
        <RotateCw className={styles.icon} aria-hidden="true" />
      </button>
    </output>
  )
}
