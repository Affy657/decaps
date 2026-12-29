import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { hasGainedLevel } from '@/features/collection/progress'
import { MissingPhoto } from '@/features/collection/MissingPhoto'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { EarnedExperience } from './EarnedExperience'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import styles from './Owned.module.css'
import { SeeLevel } from './SeeLevel'
import type { AnswerTo } from './useScan'

type NewFormatProps = {
  readonly answer: AnswerTo<'newFormat'>
  readonly onSeeLevel: () => void
  readonly onScanAgain: () => void
}

export function NewFormat({ answer, onSeeLevel, onScanAgain }: NewFormatProps) {
  const { beer, format, earnedExperience, progress } = answer
  return (
    <>
      {beer.missingPhotos.includes(format) && (
        <div className={styles.photo}>
          <MissingPhoto beer={beer} format={format} replace />
        </div>
      )}
      <EarnedExperience experience={earnedExperience} progress={progress} />
      <OutcomeActions
        beerId={beer.id}
        main={
          hasGainedLevel(progress, earnedExperience) ? <SeeLevel onSee={onSeeLevel} /> : undefined
        }
        onScanAgain={onScanAgain}
      />
    </>
  )
}

function additionOf({ formats, addedAt }: CollectedBeer, format: string): Date {
  return new Date(formats.find((owned) => owned.format === format)?.addedAt ?? addedAt)
}

type AlreadyOwnedProps = {
  readonly answer: AnswerTo<'alreadyOwned'>
  readonly onScanAgain: () => void
}

export function AlreadyOwned({ answer, onScanAgain }: AlreadyOwnedProps) {
  const texts = useTexts()
  const { beer, format } = answer
  return (
    <>
      <Card className={screenStyles.note}>{texts.alreadyOwned.text(additionOf(beer, format))}</Card>
      <OutcomeActions beerId={beer.id} onScanAgain={onScanAgain} />
    </>
  )
}
