import type { ReactNode } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import styles from './OutcomeActions.module.css'

type SeeBeerProps = {
  readonly beerId: string | undefined
  readonly isAdded: boolean
}

function SeeBeer({ beerId, isAdded }: SeeBeerProps) {
  const { newBeer } = useTexts()
  if (beerId === undefined) {
    return <ButtonLink to={PATHS.collection}>{newBeer.seeCollection}</ButtonLink>
  }
  return (
    <ButtonLink to={beerPath(beerId)} replace={isAdded}>
      {newBeer.seeBeer}
    </ButtonLink>
  )
}

type OutcomeActionsProps = {
  readonly beerId?: string | undefined
  readonly main?: ReactNode
  readonly isAdded?: boolean
  readonly isSending?: boolean
  readonly onScanAgain: () => void
}

export function OutcomeActions({
  beerId,
  main,
  isAdded = true,
  isSending = false,
  onScanAgain,
}: OutcomeActionsProps) {
  const { newBeer } = useTexts()
  return (
    <div className={styles.actions}>
      <Button variant="secondary" disabled={isSending} onClick={onScanAgain}>
        {newBeer.scanAnother}
      </Button>
      {main ?? <SeeBeer beerId={beerId} isAdded={isAdded} />}
    </div>
  )
}
