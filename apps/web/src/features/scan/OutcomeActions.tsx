import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, myLevelPath, PATHS } from '@/shared/paths'
import styles from './OutcomeActions.module.css'

type OutcomeActionsProps = {
  readonly beerId?: string | undefined
  readonly showsPath?: boolean
  readonly onSeeLevel?: (() => void) | undefined
  readonly onDispute?: (() => void) | undefined
  readonly onChangeFormat?: (() => void) | undefined
  readonly onScanAgain: () => void
}

function MainActions({ beerId, onSeeLevel }: Pick<OutcomeActionsProps, 'beerId' | 'onSeeLevel'>) {
  const { newBeer } = useTexts()
  const gainsLevel = onSeeLevel !== undefined
  return (
    <>
      {gainsLevel && (
        <Button fullWidth onClick={onSeeLevel}>
          {newBeer.seeLevel}
        </Button>
      )}
      {beerId === undefined ? (
        <ButtonLink to={PATHS.collection}>{newBeer.seeCollection}</ButtonLink>
      ) : (
        <ButtonLink variant={gainsLevel ? 'secondary' : 'primary'} to={beerPath(beerId)} replace>
          {newBeer.seeBeer}
        </ButtonLink>
      )}
    </>
  )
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
      <MainActions beerId={beerId} onSeeLevel={onSeeLevel} />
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
      </div>
    </div>
  )
}
