import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { Card } from '@/shared/components/Card/Card'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import type { Rating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AlreadyOwned.module.css'
import { BeerWords } from './BeerWords'
import { OutcomeActions } from './OutcomeActions'
import { OutcomeScreen } from './OutcomeScreen'
import screenStyles from './OutcomeScreen.module.css'
import { StagedBeer } from './StagedBeer'
import type { AnswerTo } from './useScan'

type AlreadyOwnedProps = {
  readonly answer: AnswerTo<'alreadyOwned'>
  readonly onDispute: () => void
  readonly onScanAgain: () => void
}

function GivenRating({ rating }: { readonly rating: Rating }) {
  const texts = useTexts()
  return (
    <span className={styles.words}>
      <span className={styles.label}>{texts.beer.ratingLabel}</span>
      <span className={styles.rating}>{texts.beer.ratingNumber(rating)}</span>
      <StarRating
        value={rating}
        ariaLabel={texts.beer.ratingLabel}
        formatValue={texts.beer.ratingValue}
      />
    </span>
  )
}

function additionOf({ formats, addedAt }: CollectedBeer, format: string): Date {
  return new Date(formats.find((owned) => owned.format === format)?.addedAt ?? addedAt)
}

export function AlreadyOwned({ answer, onDispute, onScanAgain }: AlreadyOwnedProps) {
  const texts = useTexts()
  const { beer, format } = answer
  return (
    <OutcomeScreen
      title={texts.alreadyOwned.title}
      stage={
        <StagedBeer
          name={beer.name}
          photo={beer.photo}
          format={format}
          {...(beer.rating !== null && { cap: <GivenRating rating={beer.rating} /> })}
        />
      }
    >
      <BeerWords beer={beer} />
      <Card className={screenStyles.note}>{texts.alreadyOwned.text(additionOf(beer, format))}</Card>
      <OutcomeActions onDispute={onDispute} onScanAgain={onScanAgain} />
    </OutcomeScreen>
  )
}
