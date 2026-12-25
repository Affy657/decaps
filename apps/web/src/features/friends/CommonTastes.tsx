import { Link } from 'react-router'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { RatingCap } from '@/features/beers/RatingCap'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { SectionHeading } from '@/features/profile/SectionHeading'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath } from '@/shared/paths'
import styles from './CommonTastes.module.css'
import {
  commonTastesOf,
  FEWEST_RATED_BEERS,
  PERCENT_LOST_PER_STAR,
  type RatedByBoth,
} from './agreement'

type MostDivisiveProps = {
  readonly rated: RatedByBoth
  readonly username: string
}

function MostDivisive({ rated, username }: MostDivisiveProps) {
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
        <span className={styles.name}>{beer.name}</span>
      </Link>
    </>
  )
}

type CommonTastesProps = {
  readonly mine: readonly CollectedBeer[]
  readonly theirs: readonly CollectedBeer[]
  readonly username: string
}

export function CommonTastes({ mine, theirs, username }: CommonTastesProps) {
  const { common, comparison } = useTexts()
  const tastes = commonTastesOf(mine, theirs)
  const rule = {
    ariaLabel: common.about(comparison.tastes),
    text: comparison.tastesRule(FEWEST_RATED_BEERS, PERCENT_LOST_PER_STAR),
  }
  return (
    <section className={styles.tastes} aria-label={comparison.tastes}>
      <SectionHeading title={comparison.tastes} info={rule} />
      {tastes === null ? (
        <p>{comparison.fewRatings}</p>
      ) : (
        <>
          <div className={styles.agreement}>
            <ProgressBar ratio={tastes.agreement / 100} ariaLabel={comparison.tastes} />
            <strong className={styles.percent}>{comparison.agreement(tastes.agreement)}</strong>
          </div>
          {tastes.mostDivisive !== null && (
            <MostDivisive rated={tastes.mostDivisive} username={username} />
          )}
        </>
      )}
    </section>
  )
}
