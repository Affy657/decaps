import { useRef } from 'react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { factsOf } from '@/features/beers/beerFacts'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import type { Rating } from '@/shared/domain/rating'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerDetails.module.css'
import { BeerStage } from './BeerStage'
import type { CollectedBeer } from './collectedBeer'
import { useGiveOpinion } from './useCollection'

function BigRating({ rating }: { readonly rating: Rating | null }) {
  const texts = useTexts()
  return (
    <div className={styles.cap} aria-hidden="true">
      {rating === null ? (
        <Cap tone="open">
          <span className={styles.unrated}>{texts.beerPage.unrated}</span>
        </Cap>
      ) : (
        <Cap>
          <span className={styles.rating}>{texts.beer.ratingNumber(rating)}</span>
          <StarRating
            value={rating}
            ariaLabel={texts.beer.ratingLabel}
            formatValue={texts.beer.ratingValue}
          />
        </Cap>
      )}
    </div>
  )
}

type OpinionProps = {
  readonly rating: Rating | null
  readonly onRate: (rating: Rating | null) => void
}

function Opinion({ rating, onRate }: OpinionProps) {
  const texts = useTexts()
  const rangeRef = useRef<HTMLInputElement>(null)
  const removeRating = () => {
    onRate(null)
    rangeRef.current?.focus()
  }
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{texts.beerPage.rate}</h2>
      <Card className={styles.opinion}>
        <StarRating
          value={rating}
          ariaLabel={texts.beer.ratingLabel}
          formatValue={texts.beer.ratingValue}
          onChange={onRate}
          rangeRef={rangeRef}
        />
        {rating !== null && (
          <button type="button" className={styles.remove} onClick={removeRating}>
            {texts.beerPage.removeRating}
          </button>
        )}
      </Card>
      <p className={styles.hint}>{texts.beerPage.rateHint}</p>
    </section>
  )
}

function Formats({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{texts.beerPage.yourFormats(beer.formats.length)}</h2>
      <ul className={styles.formats}>
        {beer.formats.map(({ format, volumeCentiliters, scannedAt }) => (
          <li key={format}>
            <BeerFrame name={beer.name} color={beer.color} format={format} />
            <strong className={styles.volume}>{texts.beer.volume(volumeCentiliters)}</strong>
            <span className={styles.date}>{texts.beerPage.scannedOn(new Date(scannedAt))}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function BeerDetails({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const giveOpinion = useGiveOpinion()
  return (
    <main className={styles.page}>
      <BeerStage beer={beer} onLike={() => giveOpinion(beer.id, { liked: !beer.liked })} />
      <div className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <BigRating rating={beer.rating} />
          <h1 ref={focusOnMount} tabIndex={-1} className={styles.name}>
            {beer.name}
          </h1>
          <p className={styles.facts}>{factsOf(beer, texts)}</p>
          <Opinion rating={beer.rating} onRate={(rating) => giveOpinion(beer.id, { rating })} />
          <Formats beer={beer} />
        </div>
      </div>
    </main>
  )
}
