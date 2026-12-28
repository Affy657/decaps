import { clsx } from 'clsx'
import { Heart } from 'lucide-react'
import { InstallSuggestion } from '@/features/account/InstallSuggestion'
import { SentByFriends } from '@/features/collection/SentByFriends'
import { TasteNote } from '@/features/collection/TasteNote'
import { UnsavedChange } from '@/features/collection/UnsavedChange'
import { useOpinion } from '@/features/collection/useOpinion'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { RatingInput } from '@/shared/components/RatingInput/RatingInput'
import { fittingInCap } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { BeerWords } from './BeerWords'
import { EarnedExperience } from './EarnedExperience'
import { FirstTimes } from './FirstTimes'
import { hasFirstTime } from './hasFirstTime'
import styles from './NewBeer.module.css'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import { Spray } from './Spray'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type NewBeerProps = {
  readonly answer: AnswerTo<'newBeer'>
  readonly isNeverSeen?: boolean
  readonly onSeeLevel?: (() => void) | undefined
  readonly onDispute?: (() => void) | undefined
  readonly onChangeFormat?: (() => void) | undefined
  readonly onScanAgain: () => void
}

function Rank({ position }: { readonly position: number }) {
  const texts = useTexts()
  const rank = texts.beer.rank(position)
  return (
    <>
      <span className={clsx(styles.face, styles.brandFace)} aria-hidden="true">
        {texts.common.appName}
      </span>
      <span className={clsx(styles.face, styles.rankFace)}>
        <span className={styles.rank} style={fittingInCap(rank)}>
          {rank}
        </span>{' '}
        {texts.beer.noun}
      </span>
    </>
  )
}

export function NewBeer({ answer, isNeverSeen = false, ...actions }: NewBeerProps) {
  const texts = useTexts()
  const {
    beer,
    discovered,
    format,
    beerCount,
    newTraits,
    experienceGains,
    earnedExperience,
    progress,
  } = answer
  const opinion = useOpinion(beer)
  const hasDetails = discovered || hasFirstTime(newTraits)

  return (
    <OutcomeScreen
      title={isNeverSeen || discovered ? texts.identify.neverSeen : texts.newBeer.title}
      foamy
      uncapping
      short={hasDetails}
      stage={
        <>
          <Spray />
          <StagedBeer beer={beer} format={format} cap={<Rank position={beerCount} />} uncapping />
        </>
      }
    >
      <BeerWords beer={beer} />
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
      {hasDetails && (
        <FirstTimes
          isDiscovery={discovered}
          newTraits={newTraits}
          experienceGains={experienceGains}
        />
      )}
      <EarnedExperience experience={earnedExperience} progress={progress} />
      {beerCount === 1 && <InstallSuggestion />}
      <OutcomeActions beerId={beer.id} {...actions} />
    </OutcomeScreen>
  )
}
