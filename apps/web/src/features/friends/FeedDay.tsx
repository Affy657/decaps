import { clsx } from 'clsx'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { RatingCap } from '@/features/beers/RatingCap'
import { shownName } from '@/features/beers/shownName'
import { hasLeftCollection } from '@/features/collection/collectionChanges'
import type { FriendBeer } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, memberPath } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
import { arrivalRank } from './arrivalRank'
import { CheerButton } from './CheerButton'
import { EventBeer } from './EventBeer'
import { EventHeader } from './EventHeader'
import styles from './FeedDay.module.css'
import type { FeedGroup } from './groupFeed'
import { useToggleCheer } from './useFriends'

const FOLDED_BEERS = 4

function Discovery() {
  const { activity } = useTexts()
  return (
    <span className={styles.discovery}>
      <Sparkles className={styles.sparkles} aria-hidden="true" />
      {activity.discovered}
    </span>
  )
}

type FeedBeerProps = {
  readonly beer: FriendBeer
  readonly unfoldedRank: number
  readonly onProblem: (error: Error | null) => void
}

function FeedBeer({ beer, unfoldedRank, onProblem }: FeedBeerProps) {
  const { beerId, catalogPhoto, beerColor, format, discovered } = beer
  const texts = useTexts()
  const name = shownName(beer.beerName, texts)
  const { mutate } = useToggleCheer(beer)
  const toggleCheer = () => {
    onProblem(null)
    mutate(!beer.cheers.yours, {
      onError: (error) => onProblem(hasLeftCollection(error) ? null : error),
    })
  }
  const rating = beer.rating === null ? null : toRating(beer.rating)
  const label = [
    name,
    discovered && texts.activity.discovered.toLowerCase(),
    rating !== null && texts.collection.rating(rating),
  ]
    .filter(Boolean)
    .join(', ')
  return (
    <li
      className={clsx(styles.place, unfoldedRank >= 0 && styles.unfolded)}
      style={{ '--arrival-rank': arrivalRank(unfoldedRank) }}
    >
      <Link className={styles.beer} to={beerPath(beerId)} aria-label={label}>
        <EventBeer
          beer={{ name, color: beerColor, catalogPhoto }}
          format={format}
          note={discovered && <Discovery />}
        >
          {rating !== null && <RatingCap rating={rating} place="line" />}
        </EventBeer>
      </Link>
      <CheerButton beer={beer} onToggle={toggleCheer} />
    </li>
  )
}

type FeedDayProps = {
  readonly group: FeedGroup
  readonly today: Date
}

export function FeedDay({ group, today }: FeedDayProps) {
  const texts = useTexts()
  const { username, latest, beers } = group
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(beers, FOLDED_BEERS)
  const [problem, setProblem] = useState<Error | null>(null)
  return (
    <Card as="article" className={styles.card}>
      <EventHeader member={group} day={texts.activity.day(latest, today)}>
        <h2 className={styles.title}>
          <Link className={styles.member} to={memberPath(username)}>
            {username}
          </Link>{' '}
          {texts.activity.uncapped(beers.length)}
        </h2>
      </EventHeader>
      <ul ref={listRef} className={styles.beers}>
        {shown.map((beer, position) => (
          <FeedBeer
            key={beer.beerId}
            beer={beer}
            unfoldedRank={position - FOLDED_BEERS}
            onProblem={setProblem}
          />
        ))}
      </ul>
      {problem !== null && <Problem error={problem} />}
      {hiddenCount > 0 && (
        <Button variant="ghost" onClick={unfold}>
          {texts.common.more(hiddenCount)}
        </Button>
      )}
    </Card>
  )
}
