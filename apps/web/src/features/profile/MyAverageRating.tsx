import { Link } from 'react-router'
import { sortedCollectionPath } from '@/features/collection/collectionView'
import { Cap } from '@/shared/components/Cap/Cap'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { nearestRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './MyAverageRating.module.css'

export function MyAverageRating({ average }: { readonly average: number | null }) {
  const { beer, profile } = useTexts()
  if (average === null) return null
  return (
    <Link className={styles.average} to={sortedCollectionPath('bestRated')}>
      <Cap>{beer.ratingNumber(average)}</Cap>
      <div>
        <h2 className={styles.title}>{profile.averageRating}</h2>
        <span aria-hidden="true">
          <StarRating
            value={nearestRating(average)}
            ariaLabel={profile.averageRating}
            formatValue={beer.ratingValue}
          />
        </span>
      </div>
    </Link>
  )
}
