import { Heart } from 'lucide-react'
import { InstallSuggestion } from '@/features/account/InstallSuggestion'
import { hasGainedLevel } from '@/features/collection/progress'
import { MissingPhoto } from '@/features/collection/MissingPhoto'
import { SentByFriends } from '@/features/collection/SentByFriends'
import { TasteNote } from '@/features/collection/TasteNote'
import { UnsavedChange } from '@/features/collection/UnsavedChange'
import { useOpinion } from '@/features/collection/useOpinion'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { RatingInput } from '@/shared/components/RatingInput/RatingInput'
import { useTexts } from '@/shared/i18n/useTexts'
import { EarnedExperience } from './EarnedExperience'
import { FirstTimes } from './FirstTimes'
import { hasDetails } from './hasDetails'
import styles from './NewBeer.module.css'
import { OutcomeActions } from './OutcomeActions'
import screenStyles from './OutcomeScreen.module.css'
import { SeeLevel } from './SeeLevel'
import type { AnswerTo } from './useScan'

type NewBeerProps = {
  readonly answer: AnswerTo<'newBeer'>
  readonly isNeverSeen: boolean
  readonly onSeeLevel: () => void
  readonly onScanAgain: () => void
}

export function NewBeer({ answer, isNeverSeen, onSeeLevel, onScanAgain }: NewBeerProps) {
  const texts = useTexts()
  const {
    beer,
    format,
    discovered,
    beerCount,
    newTraits,
    experienceGains,
    earnedExperience,
    progress,
  } = answer
  const opinion = useOpinion(beer)

  return (
    <>
      <SentByFriends sentBy={answer.sentBy} title={texts.sending.hadSent} />
      {isNeverSeen && <Card className={screenStyles.note}>{texts.identify.thanks}</Card>}
      <Card className={styles.opinion}>
        <div className={styles.rating}>
          <RatingInput
            value={opinion.rating}
            ariaLabel={texts.beer.ratingLabel}
            formatValue={texts.beer.ratingValue}
            formatCap={texts.beer.ratingCap}
            onChange={opinion.rate}
          />
          <IconButton
            icon={Heart}
            ariaLabel={texts.beer.like}
            pressed={opinion.liked}
            onClick={opinion.toggleLike}
          />
        </div>
        <TasteNote taste={opinion.taste} onDescribe={opinion.describe} />
      </Card>
      <UnsavedChange />
      {beer.missingPhotos.includes(format) && (
        <div className={styles.photo}>
          <MissingPhoto beer={beer} format={format} replace />
        </div>
      )}
      {hasDetails(answer) && (
        <FirstTimes
          isDiscovery={discovered}
          newTraits={newTraits}
          experienceGains={experienceGains}
        />
      )}
      <EarnedExperience experience={earnedExperience} progress={progress} />
      <div className={styles.install}>{beerCount === 1 && <InstallSuggestion />}</div>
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
