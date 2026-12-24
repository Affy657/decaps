import { Heart, Trash2 } from 'lucide-react'
import { useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { factsOf } from '@/features/beers/beerFacts'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import type { Rating } from '@/shared/domain/rating'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import styles from './BeerDetails.module.css'
import { BeerStage } from './BeerStage'
import type { CollectedBeer } from './collectedBeer'
import { FriendsWithBeer } from './FriendsWithBeer'
import { RemovalSheet } from './RemovalSheet'
import { useCollectionBehind } from './shownCollection'
import { useBeer } from './useBeer'
import { useOpinion } from './useOpinion'
import { useRemoval } from './useRemoval'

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

function FriendsToo({ beer }: { readonly beer: string }) {
  const texts = useTexts()
  const { data: { friends } = { friends: [] } } = useBeer(beer)
  return <FriendsWithBeer title={texts.beerPage.friendsHaveIt(friends)} friends={friends} />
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
        {beer.formats.map(({ format, addedAt }) => (
          <li key={format}>
            <BeerFrame beer={beer} format={format} />
            <strong className={styles.volume}>{texts.beer.volume(volumeOf(format))}</strong>
            <span className={styles.date}>{texts.beerPage.scannedOn(new Date(addedAt))}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Removal({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const navigate = useNavigate()
  const remove = useRemoval()
  const search = useCollectionBehind()
  const [isOpen, setIsOpen] = useState(false)
  const removeFormat = (format: BeerFormat) => {
    setIsOpen(false)
    remove(beer, format)
  }
  const removeBeer = async () => {
    await navigate({ pathname: PATHS.collection, search }, { replace: true })
    remove(beer, null)
  }
  return (
    <>
      <button type="button" className={styles.removal} onClick={() => setIsOpen(true)}>
        <Trash2 className={styles.icon} aria-hidden="true" />
        {beer.formats.length > 1 ? texts.removal.open : texts.removal.removeBeer}
      </button>
      <RemovalSheet
        beer={beer}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onRemoveFormat={removeFormat}
        onRemoveBeer={() => void removeBeer()}
      />
    </>
  )
}

export function BeerDetails({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { rating, liked, rate, toggleLike } = useOpinion(beer)
  const [wasRated] = useReducer(Boolean, rating !== null)
  return (
    <main className={styles.page}>
      <BeerStage beer={beer} formats={beer.formats}>
        <p className={styles.count}>{texts.collection.formats(beer.formats.length)}</p>
        <IconButton
          icon={Heart}
          ariaLabel={texts.beer.like}
          variant="raised"
          pressed={liked}
          onClick={toggleLike}
        />
      </BeerStage>
      <div className={styles.panel} data-surface="light">
        <div className={styles.details}>
          <BigRating rating={rating} />
          <h1
            ref={focusOnMount}
            tabIndex={-1}
            className={styles.name}
            style={fittingWords(beer.name)}
          >
            {beer.name}
          </h1>
          <p className={styles.facts}>{factsOf(beer, texts)}</p>
          {wasRated && <FriendsToo beer={beer.id} />}
          <Opinion rating={rating} onRate={rate} />
          {!wasRated && <FriendsToo beer={beer.id} />}
          <Formats beer={beer} />
          <div className={styles.section}>
            <ButtonLink variant="ghost" to={`${beerPath(beer.id)}/change`}>
              {texts.suggestChange.title}
            </ButtonLink>
          </div>
          <Removal beer={beer} />
        </div>
      </div>
    </main>
  )
}
