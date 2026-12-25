import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, myLevelPath, PATHS } from '@/shared/paths'
import styles from './OutcomeActions.module.css'

type OutcomeActionsProps = {
  readonly beerId?: string
  readonly showsPath?: boolean
  readonly onSeeLevel?: (() => void) | undefined
  readonly onDispute?: (() => void) | undefined
  readonly onChangeFormat?: (() => void) | undefined
  readonly onScanAgain: () => void
}

export function OutcomeActions({
  beerId,
  showsPath = false,
  onSeeLevel,
  onDispute,
  onChangeFormat,
  onScanAgain,
}: OutcomeActionsProps) {
  const texts = useTexts()
  return (
    <div className={styles.actions}>
      {onSeeLevel === undefined ? (
        <ButtonLink to={PATHS.collection}>{texts.newBeer.seeCollection}</ButtonLink>
      ) : (
        <Button fullWidth onClick={onSeeLevel}>
          {texts.newBeer.seeLevel}
        </Button>
      )}
      {showsPath && (
        <ButtonLink variant="secondary" to={myLevelPath}>
          {texts.levelUp.seePath}
        </ButtonLink>
      )}
      <div className={styles.others}>
        <Button variant="ghost" onClick={onScanAgain}>
          {texts.newBeer.scanAnother}
        </Button>
        {onDispute !== undefined && (
          <Button variant="ghost" onClick={onDispute}>
            {texts.wrongBeer.title}
          </Button>
        )}
        {onChangeFormat !== undefined && (
          <Button variant="ghost" onClick={onChangeFormat}>
            {texts.rightFormat.open}
          </Button>
        )}
        {beerId !== undefined && (
          <ButtonLink variant="ghost" to={beerPath(beerId)}>
            {texts.newBeer.seeBeer}
          </ButtonLink>
        )}
      </div>
    </div>
  )
}
