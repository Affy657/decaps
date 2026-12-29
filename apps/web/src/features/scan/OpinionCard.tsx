import { Heart } from 'lucide-react'
import { TasteNote } from '@/features/collection/TasteNote'
import type { useOpinion } from '@/features/collection/useOpinion'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { RatingInput } from '@/shared/components/RatingInput/RatingInput'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './OpinionCard.module.css'

type OpinionCardProps = { readonly opinion: ReturnType<typeof useOpinion> }

export function OpinionCard({ opinion }: OpinionCardProps) {
  const { beer } = useTexts()
  return (
    <Card className={styles.opinion}>
      <div className={styles.rating}>
        <RatingInput
          value={opinion.rating}
          ariaLabel={beer.ratingLabel}
          formatValue={beer.ratingValue}
          formatCap={beer.ratingCap}
          onChange={opinion.rate}
        />
        <IconButton
          icon={Heart}
          ariaLabel={beer.like}
          pressed={opinion.liked}
          onClick={opinion.toggleLike}
        />
      </div>
      <TasteNote taste={opinion.taste} onDescribe={opinion.describe} />
    </Card>
  )
}
