import { Beer } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import styles from './OutcomeActions.module.css'

export type Addition = {
  readonly isAdding: boolean
  readonly onAdd: () => void
  readonly onScanAgain: () => void
}

type AddActionsProps = Addition & {
  readonly beerId: string
  readonly label: string
}

export function AddActions({ beerId, label, isAdding, onAdd, onScanAgain }: AddActionsProps) {
  const texts = useTexts()
  return (
    <div className={styles.actions}>
      <Button fullWidth loading={isAdding} onClick={onAdd}>
        <Beer aria-hidden="true" />
        {label}
      </Button>
      <Button variant="secondary" fullWidth onClick={onScanAgain}>
        {texts.newBeer.scanAnother}
      </Button>
      <div className={styles.others}>
        <ButtonLink variant="ghost" to={beerPath(beerId)}>
          {texts.newBeer.seeBeer}
        </ButtonLink>
        <ButtonLink variant="ghost" to={PATHS.collection}>
          {texts.newBeer.seeCollection}
        </ButtonLink>
      </div>
    </div>
  )
}
