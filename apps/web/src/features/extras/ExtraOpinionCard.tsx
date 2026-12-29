import { Heart } from 'lucide-react'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { RatingInput } from '@/shared/components/RatingInput/RatingInput'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'
import type { ExtraOpinion } from './collectedExtra'
import styles from './ExtraOpinionCard.module.css'

type ExtraOpinionCardProps = {
  readonly opinion: ExtraOpinion
  readonly onChange: (opinion: ExtraOpinion) => void
}

export function ExtraOpinionCard({ opinion, onChange }: ExtraOpinionCardProps) {
  const { beer, extras } = useTexts()
  const { rating, liked } = opinion
  return (
    <Card className={styles.opinion}>
      <RatingInput
        value={rating}
        ariaLabel={beer.ratingLabel}
        formatValue={beer.ratingValue}
        formatCap={beer.ratingCap}
        onChange={(chosen) => onChange({ rating: chosen, liked })}
      />
      <IconButton
        icon={Heart}
        ariaLabel={extras.like}
        pressed={liked}
        onClick={() => {
          if (!liked) vibrate('like')
          onChange({ rating, liked: !liked })
        }}
      />
    </Card>
  )
}
