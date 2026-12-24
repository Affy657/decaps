import { useState } from 'react'
import { Link } from 'react-router'
import { beerPath } from '@/features/beers/beerPath'
import { BeerTile } from '@/features/beers/BeerTile'
import type { FriendBeer } from '@/shared/api/client'
import { Badge } from '@/shared/components/Badge/Badge'
import { initialOf } from '@/shared/domain/member'
import { toRating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FeedDay.module.css'
import type { FeedGroup } from './groupFeed'
import { memberPath } from './memberPath'

const FOLDED_BEERS = 6

function FeedBeer({ beer }: { readonly beer: FriendBeer }) {
  const { beerId, beerName, catalogPhoto, beerColor, format } = beer
  const texts = useTexts()
  const rating = beer.rating === null ? null : toRating(beer.rating)
  const label = rating === null ? beerName : `${beerName}, ${texts.collection.rating(rating)}`
  return (
    <li>
      <Link className={styles.beer} to={beerPath(beerId)} aria-label={label}>
        <BeerTile
          name={beerName}
          photo={catalogPhoto?.small ?? null}
          color={beerColor}
          format={format}
          rating={rating}
        />
      </Link>
    </li>
  )
}

type FeedDayProps = {
  readonly group: FeedGroup
  readonly today: Date
}

export function FeedDay({ group, today }: FeedDayProps) {
  const texts = useTexts()
  const { username, badgeColor, latest, beers } = group
  const [unfolded, setUnfolded] = useState(beers.length <= FOLDED_BEERS)
  const shown = unfolded ? beers : beers.slice(0, FOLDED_BEERS)
  return (
    <article>
      <header className={styles.header}>
        <Badge color={badgeColor}>{initialOf(username)}</Badge>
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
      <ul className={styles.beers}>
        {shown.map((beer) => (
          <FeedBeer key={beer.beerId} beer={beer} />
        ))}
      </ul>
      {!unfolded && (
        <button type="button" className={styles.more} onClick={() => setUnfolded(true)}>
          {texts.activity.more(beers.length - FOLDED_BEERS)}
        </button>
      )}
    </article>
  )
}
