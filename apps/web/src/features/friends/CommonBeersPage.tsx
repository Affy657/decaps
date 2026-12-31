import { useParams } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { useCollectionQuery } from '@/features/collection/useCollection'
import type { MemberProfile, Profile } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyPanel } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { Screen } from '@/shared/page/Screen'
import { GhostSearch, SearchedList } from '@/shared/page/SearchedList'
import { memberPath } from '@/shared/paths'
import { placesOf } from '@/shared/placesOf'
import { useGoBack } from '@/shared/useGoBack'
import { CommonBeerRow } from './CommonBeerRow'
import { commonBeersOf, type CommonBeer } from './commonBeers'
import styles from './CommonBeersPage.module.css'
import { GhostCommonBeer } from './GhostCommonBeer'
import { MemberGate } from './MemberGate'
import { useMemberCollection } from './useFriends'

const FRAMES = 6
const GHOST_BEERS = 8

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
      isSuggesting
    >
      {(found) => (
        <div className={styles.list}>
          <div className={styles.sides} aria-hidden="true">
            <MemberBadge member={me} />
            <MemberBadge member={member} />
          </div>
          <ul className={styles.rows} aria-label={title}>
            {found.map((common, place) => (
              <CommonBeerRow
                key={common.beer.id}
                common={common}
                place={place}
                username={member.username}
              />
            ))}
          </ul>
        </div>
      )}
    </SearchedList>
  )
}

function GhostCommonBeerList({ count }: { readonly count: number }) {
  return (
    <Ghosts>
      <GhostSearch count={count} />
      <div className={styles.list}>
        <div className={styles.sides}>
          <GhostBadge />
          <GhostBadge />
        </div>
        {placesOf(GHOST_BEERS).map((place) => (
          <GhostCommonBeer key={place} place={place} />
        ))}
      </div>
    </Ghosts>
  )
}

export function CommonBeersPage() {
  const { comparison } = useTexts()
  const { username = '' } = useParams()
  const goBack = useGoBack(memberPath(username))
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
      {(member) => {
        const loading = <GhostCommonBeerList count={member.data?.commonBeerCount ?? 0} />
        return (
          <Screen title={title} onBack={goBack}>
            <Loaded query={member} loading={loading}>
              {(profile) => (
                <Loaded query={mine} loading={loading}>
                  {() => (
                    <Loaded query={theirs} loading={loading}>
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
        )
      }}
    </MemberGate>
  )
}
