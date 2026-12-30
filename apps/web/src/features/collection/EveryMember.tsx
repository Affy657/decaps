import { Heart, Star, Users } from 'lucide-react'
import type { BeerTotals } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './EveryMember.module.css'
import { isWorthCounting } from './worthCounting'

export function EveryMember({ totals }: { readonly totals: BeerTotals }) {
  const { beer, beerPage } = useTexts()
  const { memberCount, ratingCount, averageRating, likeCount } = totals
  if (!isWorthCounting(totals)) return null
  const likes = likeCount === null ? null : beerPage.count(likeCount)
  const members = beerPage.count(memberCount)
  return (
    <ul className={styles.totals} aria-label={beerPage.everyMember}>
      {averageRating !== null && (
        <li className={styles.total}>
          <Star className={styles.star} aria-hidden="true" />
          <strong>{beer.ratingNumber(averageRating)}</strong> {beerPage.ratings(ratingCount)}
        </li>
      )}
      {likes !== null && (
        <li>
          <span className={styles.total} role="img" aria-label={`${likes} ${beerPage.likes}`}>
            <Heart className={styles.heart} aria-hidden="true" />
            <strong>{likes}</strong>
          </span>
        </li>
      )}
      <li>
        <span className={styles.total} role="img" aria-label={`${members} ${beerPage.haveIt}`}>
          <Users aria-hidden="true" />
          <strong>{members}</strong>
        </span>
      </li>
    </ul>
  )
}
