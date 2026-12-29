import { RotateCw } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useLooseCap } from '@/features/beers/useLooseCap'
import type { Problem } from '@/shared/api/problem'
import { findNetwork } from '@/shared/api/findNetwork'
import { Button } from '@/shared/components/Button/Button'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { EmptyBottle } from './EmptyBottle'
import styles from './OutageScreen.module.css'
import { SpilledBottle } from './SpilledBottle'

function descriptionOf(problem: Problem, texts: Texts): string {
  if (problem === 'offline' || problem === 'serverDown') return texts.outage[problem]
  return problem === 'tooManyCalls' ? texts.errors.tooManyCalls : texts.outage.unexpected
}

type OutageScreenProps = {
  readonly problem: Problem
  readonly onRetry: () => void
}

export function OutageScreen({ problem, onRetry }: OutageScreenProps) {
  const texts = useTexts()
  const navigate = useNavigate()
  const hold = useLooseCap(1)
  const isOffline = problem === 'offline'
  const retry = () => {
    void findNetwork()
    onRetry()
  }
  return (
    <MessageScreen
      tone="error"
      title={isOffline ? texts.scan.offline : texts.outage.title}
      description={descriptionOf(problem, texts)}
      picture={
        isOffline ? (
          <EmptyBottle hold={hold} onUncapped={() => void navigate(PATHS.game)} />
        ) : (
          <SpilledBottle />
        )
      }
    >
      <Button fullWidth onClick={retry}>
        <RotateCw className={styles.icon} aria-hidden="true" />
        {texts.common.retry}
      </Button>
      {isOffline && (
        <Button variant="ghost" fullWidth onClick={hold.touch}>
          {texts.game.play}
        </Button>
      )}
    </MessageScreen>
  )
}
