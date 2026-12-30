import { Card } from '@/shared/components/Card/Card'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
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
  const { beer, beerPage, common } = useTexts()
  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <InfoBubble ariaLabel={common.about(beerPage.rate)} text={beerPage.rateHint}>
          <h2 className={styles.title}>{beerPage.rate}</h2>
        </InfoBubble>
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
