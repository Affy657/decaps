import { clsx } from 'clsx'
import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { RatingCap } from '@/features/beers/RatingCap'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import textStyles from '@/styles/text.module.css'
import type { RatedByBoth } from './agreement'
import styles from './MostDivisive.module.css'

type MostDivisiveProps = {
  readonly rated: RatedByBoth
  readonly username: string
}

export function MostDivisive({ rated, username }: MostDivisiveProps) {
  const { comparison } = useTexts()
  const { beer, myRating, theirRating } = rated
  return (
    <>
      <h3 className={styles.question}>{comparison.mostDivisive}</h3>
      <Link
        className={styles.divisive}
        to={beerPath(beer.id)}
        aria-label={`${beer.name}, ${comparison.ratings(myRating, username, theirRating)}`}
      >
        <span className={styles.mine}>
          <RatingCap rating={myRating} place="row" />
        </span>
        <BeerFrame beer={beer} format={beer.formats[0].format} />
        <span className={styles.theirs}>
          <RatingCap rating={theirRating} place="row" />
        </span>
        <span className={clsx(textStyles.clamped, styles.name)}>{beer.name}</span>
      </Link>
    </>
  )
}
