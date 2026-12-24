import { Cap } from '@/shared/components/Cap/Cap'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { nearestRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AverageRating.module.css'

export function AverageRating({ average }: { readonly average: number | null }) {
  const texts = useTexts()
  return (
    <div className={styles.average}>
      <Cap>
        {average === null ? (
          <span className={styles.unrated}>{texts.profile.noRating}</span>
        ) : (
          <>
            <span className={styles.label}>{texts.profile.averageRating}</span>
            <strong className={styles.number}>{texts.beer.ratingNumber(average)}</strong>
            <span className={styles.stars} aria-hidden="true">
              <StarRating
                value={nearestRating(average)}
                ariaLabel={texts.profile.averageRating}
                formatValue={texts.beer.ratingValue}
              />
            </span>
          </>
        )}
      </Cap>
    </div>
  )
}
