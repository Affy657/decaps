import { clsx } from 'clsx'
import { Cap } from '@/shared/components/Cap/Cap'
import type { Rating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './RatingCap.module.css'

type RatingCapProps = {
  readonly rating: Rating
  readonly place: 'card' | 'row' | 'line'
}

export function RatingCap({ rating, place }: RatingCapProps) {
  const texts = useTexts()
  return (
    <span className={clsx(styles.cap, styles[place])}>
      <Cap>
        <span className={styles.number}>{texts.beer.ratingNumber(rating)}</span>
      </Cap>
    </span>
  )
}
