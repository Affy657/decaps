import { Card } from '@/shared/components/Card/Card'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { RatingInput } from '@/shared/components/RatingInput/RatingInput'
import type { Rating } from '@/shared/domain/rating'
import type { Taste } from '@/shared/domain/taste'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Opinion.module.css'
import { TasteNote } from './TasteNote'

type OpinionProps = {
  readonly rating: Rating | null
  readonly onRate: (rating: Rating | null) => void
  readonly taste: Taste
  readonly onDescribe: (taste: Taste) => void
}

export function Opinion({ rating, onRate, taste, onDescribe }: OpinionProps) {
  const { beer, beerPage } = useTexts()
  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <WithInfo info={{ title: beerPage.rate, text: beerPage.rateHint }}>
          <h2 className={styles.title}>{beerPage.rate}</h2>
        </WithInfo>
      </div>
      <Card className={styles.card}>
        <div className={styles.stars}>
          <RatingInput
            value={rating}
            ariaLabel={beer.ratingLabel}
            formatValue={beer.ratingValue}
            formatCap={beer.ratingCap}
            onChange={onRate}
          />
        </div>
        <TasteNote taste={taste} onDescribe={onDescribe} />
      </Card>
    </section>
  )
}
