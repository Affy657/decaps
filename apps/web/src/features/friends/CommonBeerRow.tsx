import { clsx } from 'clsx'
import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { RatingCap } from '@/features/beers/RatingCap'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { beerPath } from '@/shared/paths'
import textStyles from '@/styles/text.module.css'
import type { CommonBeer } from './commonBeers'
import styles from './CommonBeerRow.module.css'

type CommonBeerRowProps = {
  readonly common: CommonBeer
  readonly place: number
  readonly username: string
}

export function CommonBeerRow({ common, place, username }: CommonBeerRowProps) {
  const { comparison } = useTexts()
  const { beer, myRating, theirRating } = common
  return (
    <NearbyItem name={beer.id} place={place}>
      <Link
        className={styles.row}
        to={beerPath(beer.id)}
        aria-label={`${beer.name}, ${comparison.ratings(myRating, username, theirRating)}`}
      >
        <span>{myRating !== null && <RatingCap rating={myRating} place="row" />}</span>
        <OpenedBeer beer={beer.id}>
          <span className={styles.picture}>
            <BeerFrame beer={beer} format={beer.formats[0].format} />
          </span>
        </OpenedBeer>
        <span className={clsx(textStyles.clamped, styles.name)}>{beer.name}</span>
        <span>{theirRating !== null && <RatingCap rating={theirRating} place="row" />}</span>
      </Link>
    </NearbyItem>
  )
}
