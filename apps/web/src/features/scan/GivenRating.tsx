import { StarRating } from '@/shared/components/StarRating/StarRating'
import type { Rating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './GivenRating.module.css'

export function GivenRating({ rating }: { readonly rating: Rating }) {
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
