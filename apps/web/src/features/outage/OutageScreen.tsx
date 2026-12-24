import { RotateCw } from 'lucide-react'
import type { Problem } from '@/shared/api/problem'
import { findNetwork } from '@/shared/api/wakeServer'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyBottle } from './EmptyBottle'
import styles from './OutageScreen.module.css'
import { SpilledBottle } from './SpilledBottle'

type OutageScreenProps = {
  readonly problem: Problem
  readonly onRetry: () => void
}

export function OutageScreen({ problem, onRetry }: OutageScreenProps) {
  const texts = useTexts()
  const isOffline = problem === 'offline'
  const retry = () => {
    void findNetwork()
    onRetry()
  }
  const description = isOffline || problem === 'serverDown' ? problem : 'unexpected'
  return (
    <MessageScreen
      tone="error"
      title={isOffline ? texts.scan.offline : texts.outage.title}
      description={texts.outage[description]}
      picture={isOffline ? <EmptyBottle /> : <SpilledBottle />}
    >
      <Button fullWidth onClick={retry}>
        <RotateCw className={styles.icon} aria-hidden="true" />
        {texts.common.retry}
      </Button>
    </MessageScreen>
  )
}
