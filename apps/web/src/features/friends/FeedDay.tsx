import { clsx } from 'clsx'
import { Sparkles } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { BeerTile } from '@/features/beers/BeerTile'
import { RatedFrame, type RatedFrameProps } from '@/features/beers/RatedFrame'
import { hasLeftCollection } from '@/features/collection/collectionChanges'
import type { FriendBeer } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { Cap } from '@/shared/components/Cap/Cap'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, memberPath } from '@/shared/paths'
import { arrivalRank } from './arrivalRank'
import { CheerButton } from './CheerButton'
import styles from './FeedDay.module.css'
import type { FeedGroup } from './groupFeed'
import { useToggleCheer } from './useFriends'

const FOLDED_BEERS = 6

function Discovery() {
  return (
    <span className={styles.discovery}>
      <Cap tone="accent">
        <Sparkles className={styles.sparkles} aria-hidden="true" />
      </Cap>
    </span>
  )
}

function LoneBeer(frame: RatedFrameProps) {
  return (
    <>
      <span className={styles.lonePicture} aria-hidden="true">
        <RatedFrame {...frame} />
      </span>
      <span className={styles.loneName} aria-hidden="true">
        {frame.beer.name}
      </span>
    </>
  )
}

type FeedBeerProps = {
  readonly beer: FriendBeer
  readonly isAlone: boolean
  readonly unfoldedRank: number
  readonly onProblem: (error: Error | null) => void
}

function FeedBeer({ beer, isAlone, unfoldedRank, onProblem }: FeedBeerProps) {
  const { beerId, beerName, catalogPhoto, beerColor, format, discovered } = beer
  const texts = useTexts()
  const { mutate } = useToggleCheer(beer)
  const toggleCheer = () => {
    onProblem(null)
    mutate(!beer.cheers.yours, {
      onError: (error) => onProblem(hasLeftCollection(error) ? null : error),
    })
  }
  const rating = beer.rating === null ? null : toRating(beer.rating)
  const label = [
    beerName,
    discovered && texts.activity.discovered.toLowerCase(),
    rating !== null && texts.collection.rating(rating),
  ]
    .filter(Boolean)
    .join(', ')
  const picture = {
    beer: { name: beerName, color: beerColor, catalogPhoto },
    format,
    rating,
    children: discovered && <Discovery />,
  }
  return (
    <li
      className={clsx(styles.place, isAlone && styles.alone, unfoldedRank >= 0 && styles.unfolded)}
      style={{ '--arrival-rank': arrivalRank(unfoldedRank) }}
    >
      <Link className={styles.beer} to={beerPath(beerId)} aria-label={label}>
        {isAlone ? <LoneBeer {...picture} /> : <BeerTile {...picture} />}
        {discovered && <span className={styles.discovered}>{texts.activity.discovered}</span>}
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
  const [unfolded, setUnfolded] = useState(beers.length <= FOLDED_BEERS)
  const [problem, setProblem] = useState<Error | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const unfold = () => {
    flushSync(() => setUnfolded(true))
    listRef.current?.querySelectorAll('a').item(FOLDED_BEERS).focus()
  }
  const shown = unfolded ? beers : beers.slice(0, FOLDED_BEERS)
  return (
    <article>
      <header className={styles.header}>
        <MemberBadge member={group} />
        <div className={styles.words}>
          <h2 className={styles.title}>
            <Link className={styles.member} to={memberPath(username)}>
              {username}
            </Link>{' '}
            {texts.activity.uncapped(beers.length)}
          </h2>
          <p>{texts.activity.day(latest, today)}</p>
        </div>
      </header>
      <ul ref={listRef} className={styles.beers}>
        {shown.map((beer, position) => (
          <FeedBeer
            key={beer.beerId}
            beer={beer}
            isAlone={beers.length === 1}
            unfoldedRank={position - FOLDED_BEERS}
            onProblem={setProblem}
          />
        ))}
      </ul>
      {problem !== null && (
        <Card className={styles.problem}>
          <Problem error={problem} />
        </Card>
      )}
      {!unfolded && (
        <div className={styles.more}>
          <Button variant="ghost" onClick={unfold}>
            {texts.common.more(beers.length - FOLDED_BEERS)}
          </Button>
        </div>
      )}
    </article>
  )
}
