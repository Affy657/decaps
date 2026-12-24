import { clsx } from 'clsx'
import { Heart } from 'lucide-react'
import { useState } from 'react'
import type { ScannedBeer } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { FoamCollar } from '@/shared/components/Foam/FoamCollar'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Rays } from '@/shared/components/Rays/Rays'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import type { Rating } from '@/shared/domain/rating'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { factsOf } from './beerFacts'
import { BeerPicture } from './BeerPicture'
import { FormatTag } from './FormatTag'
import styles from './NewBeer.module.css'
import { SAMPLE_ADDITION } from './sampleAddition'

type NewBeerProps = {
  readonly beer: ScannedBeer
  readonly onScanAgain: () => void
}

const LONG_RANK = 100

function RankCap() {
  const texts = useTexts()
  const { rank } = SAMPLE_ADDITION
  return (
    <div className={styles.cap}>
      <Cap>
        <span className={clsx(styles.face, styles.brandFace)} aria-hidden="true">
          {texts.common.appName}
        </span>
        <span className={clsx(styles.face, styles.rankFace)}>
          <span className={clsx(styles.rank, rank >= LONG_RANK && styles.longRank)}>
            {texts.beer.rank(rank)}
          </span>{' '}
          {texts.beer.noun}
        </span>
      </Cap>
    </div>
  )
}

function Level() {
  const texts = useTexts()
  const { level, levelProgress, remainingExperience, friend } = SAMPLE_ADDITION
  return (
    <>
      <div className={styles.level}>
        <p>
          <strong>{texts.newBeer.level(level)}</strong>,{' '}
          {texts.newBeer.remaining(remainingExperience)}
        </p>
        <p>{texts.newBeer.friendHasIt(friend)}</p>
      </div>
      <ProgressBar ratio={levelProgress} ariaLabel={texts.newBeer.level(level)} />
    </>
  )
}

export function NewBeer({ beer, onScanAgain }: NewBeerProps) {
  const texts = useTexts()
  const [rating, setRating] = useState<Rating | null>(null)
  const [liked, setLiked] = useState(false)

  return (
    <article className={styles.screen}>
      <Rays moving />
      <div className={styles.stage}>
        <FoamCollar />
        <div className={styles.title}>
          <StickerTitle size="lg" ref={focusOnMount}>
            {texts.newBeer.title}
          </StickerTitle>
        </div>
        <div className={styles.beer}>
          <div className={styles.slap}>
            <BeerPicture name={beer.name} format={beer.container} />
          </div>
        </div>
        <RankCap />
        <div className={styles.format}>
          <FormatTag format={beer.container} volumeCentiliters={beer.volumeCentiliters} />
        </div>
      </div>
      <div className={styles.details}>
        <h2 className={styles.name}>{beer.name}</h2>
        <p>{factsOf(beer, texts)}</p>
        <Card className={styles.opinion}>
          <StarRating
            value={rating}
            ariaLabel={texts.beer.ratingLabel}
            formatValue={texts.beer.ratingValue}
            onChange={setRating}
          />
          <IconButton
            icon={Heart}
            ariaLabel={texts.beer.like}
            pressed={liked}
            onClick={() => setLiked(!liked)}
          />
        </Card>
        <Level />
        <div className={styles.actions}>
          <ButtonLink to="/collection">{texts.newBeer.seeCollection}</ButtonLink>
          <Button variant="ghost" onClick={onScanAgain}>
            {texts.newBeer.scanAnother}
          </Button>
        </div>
      </div>
    </article>
  )
}
