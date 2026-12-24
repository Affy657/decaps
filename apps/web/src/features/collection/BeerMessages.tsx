import { OutageScreen } from '@/features/outage/OutageScreen'
import type { Problem } from '@/shared/api/problem'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './BeerMessages.module.css'

type BeerOutageProps = {
  readonly problem: Problem
  readonly onRetry: () => void
}

export function BeerOutage({ problem, onRetry }: BeerOutageProps) {
  return (
    <main className={styles.missing}>
      <OutageScreen problem={problem} onRetry={onRetry} />
    </main>
  )
}

export function WaitingBeer() {
  const { common } = useTexts()
  return (
    <main className={styles.waiting}>
      <Spinner size="lg" ariaLabel={common.loading} />
    </main>
  )
}

export function LeftCatalog() {
  const texts = useTexts()
  return (
    <main className={styles.missing}>
      <MessageScreen
        title={texts.beerPage.missing}
        titleRef={focusOnMount}
        picture={<Cap>{texts.common.appName}</Cap>}
      >
        <ButtonLink to={PATHS.collection}>{texts.newBeer.seeCollection}</ButtonLink>
      </MessageScreen>
    </main>
  )
}
