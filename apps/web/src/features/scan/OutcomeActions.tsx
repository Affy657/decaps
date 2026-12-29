import type { ReactNode } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import styles from './OutcomeActions.module.css'

type SeeBeerProps = {
  readonly beerId: string | undefined
  readonly isMain: boolean
  readonly isAdded: boolean
}

function SeeBeer({ beerId, isMain, isAdded }: SeeBeerProps) {
  const { newBeer } = useTexts()
  const variant = isMain ? 'primary' : 'secondary'
  if (beerId === undefined) {
    return (
      <ButtonLink variant={variant} to={PATHS.collection}>
        {newBeer.seeCollection}
      </ButtonLink>
    )
  }
  return (
    <ButtonLink variant={variant} to={beerPath(beerId)} replace={isAdded}>
      {newBeer.seeBeer}
    </ButtonLink>
  )
}

type OutcomeActionsProps = {
  readonly beerId?: string | undefined
  readonly main?: ReactNode
  readonly other?: ReactNode
  readonly isAdded?: boolean
  readonly onScanAgain: () => void
}

export function OutcomeActions({
  beerId,
  main,
  other,
  isAdded = true,
  onScanAgain,
}: OutcomeActionsProps) {
  const { newBeer } = useTexts()
  return (
    <>
      <div className={styles.main}>
        {main ?? <SeeBeer beerId={beerId} isMain isAdded={isAdded} />}
      </div>
      <div className={styles.others}>
        {main !== undefined && <SeeBeer beerId={beerId} isMain={false} isAdded={isAdded} />}
        {other}
        <Button variant="secondary" onClick={onScanAgain}>
          {newBeer.scanAnother}
        </Button>
      </div>
    </>
  )
}
