import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { SectionHeading } from '@/features/profile/SectionHeading'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { useTexts } from '@/shared/i18n/useTexts'
import { Loaded } from '@/shared/page/Loaded'
import { commonBeersPath } from '@/shared/paths'
import { placesOf } from '@/shared/placesOf'
import { commonTastesOf, FEWEST_RATED_BEERS } from './agreement'
import { CommonBeerRow } from './CommonBeerRow'
import { commonBeersOf } from './commonBeers'
import styles from './CommonBeers.module.css'
import { GhostCommonBeer } from './GhostCommonBeer'
import { GhostDivisive } from './GhostDivisive'
import { MostDivisive } from './MostDivisive'
import { useMemberCollection } from './useFriends'

const BEERS_SHOWN = 4

type FewBeersProps = {
  readonly mine: readonly CollectedBeer[]
  readonly theirs: readonly CollectedBeer[]
  readonly username: string
}

function FewBeers({ mine, theirs, username }: FewBeersProps) {
  const divisive = commonTastesOf(mine, theirs)?.mostDivisive ?? null
  const others = commonBeersOf(mine, theirs)
    .filter(({ beer }) => beer.id !== divisive?.beer.id)
    .slice(0, divisive === null ? BEERS_SHOWN : BEERS_SHOWN - 1)
  return (
    <>
      {divisive !== null && <MostDivisive rated={divisive} username={username} />}
      <ul className={styles.rows}>
        {others.map((common, place) => (
          <CommonBeerRow key={common.beer.id} common={common} place={place} username={username} />
        ))}
      </ul>
    </>
  )
}

function GhostFewBeers({ beerCount }: { readonly beerCount: number }) {
  const isDivisive = beerCount >= FEWEST_RATED_BEERS
  const others = Math.min(beerCount, BEERS_SHOWN) - (isDivisive ? 1 : 0)
  return (
    <Ghosts>
      {isDivisive && <GhostDivisive />}
      <div className={styles.rows}>
        {placesOf(others).map((place) => (
          <GhostCommonBeer key={place} place={place} />
        ))}
      </div>
    </Ghosts>
  )
}

type CommonBeersProps = {
  readonly username: string
  readonly beerCount: number
}

export function CommonBeers({ username, beerCount }: CommonBeersProps) {
  const { comparison, friends } = useTexts()
  const mine = useCollectionQuery()
  const theirs = useMemberCollection(username)
  const loading = <GhostFewBeers beerCount={beerCount} />
  return (
    <section className={styles.beers} aria-label={comparison.commonBeers}>
      <SectionHeading title={comparison.commonBeers}>
        {beerCount > BEERS_SHOWN && (
          <ButtonLink
            variant="ghost"
            to={commonBeersPath(username)}
            ariaLabel={friends.seeAllOf(comparison.beersInCommon(beerCount))}
          >
            {friends.seeAll}
          </ButtonLink>
        )}
      </SectionHeading>
      <Loaded query={mine} loading={loading}>
        {({ beers }) => (
          <Loaded query={theirs} loading={loading}>
            {(theirBeers) => <FewBeers mine={beers} theirs={theirBeers} username={username} />}
          </Loaded>
        )}
      </Loaded>
    </section>
  )
}
