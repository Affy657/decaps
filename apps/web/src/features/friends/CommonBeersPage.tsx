import { Link, useParams } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { RatingCap } from '@/features/beers/RatingCap'
import { useCollectionQuery } from '@/features/collection/useCollection'
import type { MemberProfile, Profile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, comparisonPath } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { commonBeersOf, type CommonBeer } from './commonBeers'
import styles from './CommonBeersPage.module.css'
import { EmptyPanel } from './EmptyPanel'
import { Loaded } from './Loaded'
import { MemberGate } from './MemberGate'
import { LoadingMembers } from './MemberList'
import { Screen } from './Screen'
import { SearchedList } from './SearchedList'
import { useMemberCollection } from './useFriends'

const FRAMES = 6

type CommonBeerRowProps = {
  readonly common: CommonBeer
  readonly username: string
}

function CommonBeerRow({ common, username }: CommonBeerRowProps) {
  const { comparison } = useTexts()
  const { beer, myRating, theirRating } = common
  return (
    <li>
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
        <span className={styles.name}>{beer.name}</span>
        <span>{theirRating !== null && <RatingCap rating={theirRating} place="row" />}</span>
      </Link>
    </li>
  )
}

type CommonBeerListProps = {
  readonly title: string
  readonly beers: readonly CommonBeer[]
  readonly me: Profile
  readonly member: MemberProfile
}

function CommonBeerList({ title, beers, me, member }: CommonBeerListProps) {
  const { collection } = useTexts()
  return (
    <SearchedList
      items={beers}
      nameOf={({ beer }) => beer.name}
      label={collection.search}
      nothing={collection.noMatchTitle}
    >
      {(found) => (
        <div className={styles.list}>
          <div className={styles.sides} aria-hidden="true">
            <MemberBadge member={me} />
            <MemberBadge member={member} />
          </div>
          <ul className={styles.rows} aria-label={title}>
            {found.map((common) => (
              <CommonBeerRow key={common.beer.id} common={common} username={member.username} />
            ))}
          </ul>
        </div>
      )}
    </SearchedList>
  )
}

export function CommonBeersPage() {
  const { comparison } = useTexts()
  const { username = '' } = useParams()
  const goBack = useGoBack(comparisonPath(username))
  const { data: me } = useProfile()
  const mine = useCollectionQuery()
  const theirs = useMemberCollection(username)
  if (!me) return null
  const beers =
    mine.data === undefined || theirs.data === undefined
      ? null
      : commonBeersOf(mine.data.beers, theirs.data)
  const title =
    beers === null || beers.length === 0
      ? comparison.commonBeers
      : comparison.beersInCommon(beers.length)
  return (
    <MemberGate>
      {(member) => (
        <Screen title={title} onBack={goBack}>
          <Loaded query={member} loading={<LoadingMembers />}>
            {(profile) => (
              <Loaded query={mine} loading={<LoadingMembers />}>
                {() => (
                  <Loaded query={theirs} loading={<LoadingMembers />}>
                    {() =>
                      beers === null || beers.length === 0 ? (
                        <EmptyPanel
                          picture={<GhostFrames count={FRAMES} />}
                          title={comparison.noCommonBeer}
                        />
                      ) : (
                        <CommonBeerList title={title} beers={beers} me={me} member={profile} />
                      )
                    }
                  </Loaded>
                )}
              </Loaded>
            )}
          </Loaded>
        </Screen>
      )}
    </MemberGate>
  )
}
