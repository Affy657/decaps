import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { SectionHeading } from '@/features/profile/SectionHeading'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { commonBeersPath } from '@/shared/paths'
import { commonTastesOf } from './agreement'
import { CommonBeerRow } from './CommonBeerRow'
import { commonBeersOf } from './commonBeers'
import styles from './CommonBeers.module.css'
import { Loaded } from './Loaded'
import { LoadingMembers } from './MemberList'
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

type CommonBeersProps = {
  readonly username: string
  readonly beerCount: number
}

export function CommonBeers({ username, beerCount }: CommonBeersProps) {
  const { comparison, friends } = useTexts()
  const mine = useCollectionQuery()
  const theirs = useMemberCollection(username)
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
      <Loaded query={mine} loading={<LoadingMembers />}>
        {({ beers }) => (
          <Loaded query={theirs} loading={<LoadingMembers />}>
            {(theirBeers) => <FewBeers mine={beers} theirs={theirBeers} username={username} />}
          </Loaded>
        )}
      </Loaded>
    </section>
  )
}
