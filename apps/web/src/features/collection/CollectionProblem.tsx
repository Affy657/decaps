import { CircleHelp, WifiOff } from 'lucide-react'
import { problemTitle, type Problem } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './CollectionProblem.module.css'

type CollectionProblemProps = {
  readonly problem: Problem
  readonly isRetrying: boolean
  readonly onRetry: () => void
}

export function CollectionProblem({ problem, isRetrying, onRetry }: CollectionProblemProps) {
  const texts = useTexts()
  const isOffline = problem === 'offline'
  const Icon = isOffline ? WifiOff : CircleHelp
  return (
    <MessageScreen
      tone="error"
      title={problemTitle(problem, texts)}
      {...(isOffline && { description: texts.collection.offlineHint })}
      picture={
        <Cap tone="red">
          <Icon className={styles.icon} aria-hidden="true" />
        </Cap>
      }
    >
      <Button fullWidth loading={isRetrying} onClick={onRetry}>
        {texts.common.retry}
      </Button>
    </MessageScreen>
  )
}
