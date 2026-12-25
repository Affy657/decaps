import { useRef } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { StarRating } from '@/shared/components/StarRating/StarRating'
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
  const rangeRef = useRef<HTMLInputElement>(null)
  const removeRating = () => {
    onRate(null)
    rangeRef.current?.focus()
  }
  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <InfoBubble ariaLabel={common.about(beerPage.rate)} text={beerPage.rateHint}>
          <h2 className={styles.title}>{beerPage.rate}</h2>
        </InfoBubble>
        {rating !== null && (
          <Button variant="ghost" onClick={removeRating}>
            {beerPage.removeRating}
          </Button>
        )}
      </div>
      <Card className={styles.card}>
        <div className={styles.stars}>
          <StarRating
            value={rating}
            ariaLabel={beer.ratingLabel}
            formatValue={beer.ratingValue}
            onChange={onRate}
            rangeRef={rangeRef}
          />
          <div className={styles.cap} aria-hidden="true">
            {rating === null ? (
              <Cap tone="open">
                <span className={styles.unrated}>{beerPage.unrated}</span>
              </Cap>
            ) : (
              <Cap>{beer.ratingNumber(rating)}</Cap>
            )}
          </div>
        </div>
        <TasteNote taste={taste} onDescribe={onDescribe} />
      </Card>
    </section>
  )
}
