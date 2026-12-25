import { Heart, Trash2 } from 'lucide-react'
import { useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { factsOf } from '@/features/beers/beerFacts'
import { TasteBars } from '@/features/beers/TasteBars'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import type { BeerFormat } from '@/shared/domain/format'
import type { Rating } from '@/shared/domain/rating'
import type { Taste } from '@/shared/domain/taste'
import { fittingWords } from '@/shared/fittingWords'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS, rightFormatPath } from '@/shared/paths'
import styles from './BeerDetails.module.css'
import { BeerStage } from './BeerStage'
import type { CollectedBeer } from './collectedBeer'
import { Formats } from './Formats'
import { FriendsWithBeer } from './FriendsWithBeer'
import { RemovalSheet } from './RemovalSheet'
import { useCollectionBehind } from './shownCollection'
import { TasteNote } from './TasteNote'
import { useBeer } from './useBeer'
import { useOpinion } from './useOpinion'
import { useRemoval, useRemovalOnLeave } from './useRemoval'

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

function AverageTaste({ beer }: { readonly beer: string }) {
  const profile = useBeer(beer).data?.tasteProfile ?? null
  return profile === null ? null : <TasteBars profile={profile} />
}

type OpinionProps = {
  readonly rating: Rating | null
  readonly onRate: (rating: Rating | null) => void
  readonly taste: Taste
  readonly onDescribe: (taste: Taste) => void
}

function Opinion({ rating, onRate, taste, onDescribe }: OpinionProps) {
  const texts = useTexts()
  const rangeRef = useRef<HTMLInputElement>(null)
  const removeRating = () => {
    onRate(null)
    rangeRef.current?.focus()
  }
  return (
    <section className={styles.section}>
      <InfoBubble
        ariaLabel={texts.common.about(texts.beerPage.rate)}
        text={texts.beerPage.rateHint}
      >
        <h2 className={styles.sectionTitle}>{texts.beerPage.rate}</h2>
      </InfoBubble>
      <Card className={styles.opinion}>
        <StarRating
          value={rating}
          ariaLabel={texts.beer.ratingLabel}
          formatValue={texts.beer.ratingValue}
          onChange={onRate}
          rangeRef={rangeRef}
        />
        {rating !== null && (
          <Button variant="ghost" className={styles.remove} onClick={removeRating}>
            {texts.beerPage.removeRating}
          </Button>
        )}
        <TasteNote taste={taste} onDescribe={onDescribe} />
      </Card>
    </section>
  )
}

function Removal({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const navigate = useNavigate()
  const remove = useRemoval()
  const removeOnLeave = useRemovalOnLeave(beer)
  const search = useCollectionBehind()
  const [isOpen, setIsOpen] = useState(false)
  const removeFormat = (format: BeerFormat) => {
    setIsOpen(false)
    remove(beer, format)
  }
  const removeBeer = () => {
    removeOnLeave()
    void navigate({ pathname: PATHS.collection, search }, { replace: true })
  }
  return (
    <>
      <Button variant="ghostDanger" onClick={() => setIsOpen(true)}>
        <Trash2 className={styles.icon} aria-hidden="true" />
        {beer.formats.length > 1 ? texts.removal.open : texts.removal.removeBeer}
      </Button>
      <RemovalSheet
        beer={beer}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onRemoveFormat={removeFormat}
        onRemoveBeer={removeBeer}
      />
    </>
  )
}

export function BeerDetails({ beer }: { readonly beer: CollectedBeer }) {
  const texts = useTexts()
  const { rating, liked, taste, rate, describe, toggleLike } = useOpinion(beer)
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
          <Opinion rating={rating} onRate={rate} taste={taste} onDescribe={describe} />
          <AverageTaste beer={beer.id} />
          {!wasRated && <FriendsToo beer={beer.id} />}
          <Formats
            title={texts.beerPage.yourFormats(beer.formats.length)}
            beer={beer}
            formats={beer.formats.map(({ format, addedAt, correctableCode }) => ({
              format,
              addedAt,
              correctionPath:
                correctableCode === null ? undefined : rightFormatPath(beer.id, format),
            }))}
          />
          <div className={styles.actions}>
            <ButtonLink variant="ghost" to={`${beerPath(beer.id)}/change`}>
              {texts.suggestChange.title}
            </ButtonLink>
            <Removal beer={beer} />
          </div>
        </div>
      </div>
    </main>
  )
}
