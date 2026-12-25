import { Heart, Star, Users, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import type { BeerTotals } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './EveryMember.module.css'

type TotalProps = {
  readonly icon: LucideIcon
  readonly look?: string | undefined
  readonly value: string
  readonly children: ReactNode
}

function Total({ icon: Icon, look, value, children }: TotalProps) {
  return (
    <li className={styles.total}>
      <strong className={styles.value}>
        <Icon className={look} aria-hidden="true" />
        {value}
      </strong>{' '}
      {children}
    </li>
  )
}

const ENOUGH_TO_COUNT = 2

export function EveryMember({ totals }: { readonly totals: BeerTotals }) {
  const id = useId()
  const { beer, beerPage } = useTexts()
  const { memberCount, ratingCount, averageRating, likeCount } = totals
  if (memberCount < ENOUGH_TO_COUNT) return null
  return (
    <section className={styles.section}>
      <h2 id={id} className={styles.title}>
        {beerPage.everyMember}
      </h2>
      <ul className={styles.totals} aria-labelledby={id}>
        {averageRating !== null && (
          <Total icon={Star} look={styles.star} value={beer.ratingNumber(averageRating)}>
            {beerPage.ratings(ratingCount)}
          </Total>
        )}
        {likeCount !== null && (
          <Total icon={Heart} look={styles.heart} value={beerPage.count(likeCount)}>
            {beerPage.likes}
          </Total>
        )}
        <Total icon={Users} value={beerPage.count(memberCount)}>
          {beerPage.haveIt}
        </Total>
      </ul>
    </section>
  )
}
