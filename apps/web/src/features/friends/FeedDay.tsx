import { clsx } from 'clsx'
import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { BeerTile } from '@/features/beers/BeerTile'
import { RatedFrame } from '@/features/beers/RatedFrame'
import { shownName } from '@/features/beers/shownName'
import { hasLeftCollection } from '@/features/collection/collectionChanges'
import type { FriendBeer } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { Cap } from '@/shared/components/Cap/Cap'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, memberPath } from '@/shared/paths'
import { useFoldedList } from '@/shared/useFoldedList'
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

type FeedBeerProps = {
  readonly beer: FriendBeer
  readonly isAlone: boolean
  readonly unfoldedRank: number
  readonly onProblem: (error: Error | null) => void
}

function FeedBeer({ beer, isAlone, unfoldedRank, onProblem }: FeedBeerProps) {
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
  const picture = {
    beer: { name, color: beerColor, catalogPhoto },
    format,
    rating,
    children: discovered && <Discovery />,
  }
  return (
    <li
      className={clsx(styles.place, isAlone && styles.alone, unfoldedRank >= 0 && styles.unfolded)}
      style={{ '--arrival-rank': arrivalRank(unfoldedRank) }}
    >
      {isAlone && (
        <span className={styles.lonePicture} aria-hidden="true">
          <RatedFrame {...picture} />
        </span>
      )}
      <Link className={styles.beer} to={beerPath(beerId)} aria-label={label}>
        {isAlone ? (
          <span className={styles.loneName} aria-hidden="true">
            {name}
          </span>
        ) : (
          <BeerTile {...picture} />
        )}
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
  const { shown, hiddenCount, listRef, unfold } = useFoldedList(beers, FOLDED_BEERS)
  const [problem, setProblem] = useState<Error | null>(null)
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
      {hiddenCount > 0 && (
        <div className={styles.more}>
          <Button variant="ghost" onClick={unfold}>
            {texts.common.more(hiddenCount)}
          </Button>
        </div>
      )}
    </article>
  )
}
