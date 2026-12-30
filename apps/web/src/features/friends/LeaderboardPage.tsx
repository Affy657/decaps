import type { UseQueryResult } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { EmptyMessage } from './EmptyPanel'
import { GhostBadge } from './GhostBadge'
import { GhostRow } from './GhostRow'
import styles from './LeaderboardPage.module.css'
import { Loaded } from './Loaded'
import { MyPlace } from './MyPlace'
import { rankPiles } from './ranking'
import { Ranking } from './Ranking'
import { Screen } from './Screen'
import { ShareMyLink } from './ShareMyLink'
import { useLeaderboard, useWorldLeaderboard } from './useFriends'

const GHOST_ROWS = 5
const FIRST_OF_THE_WORLD = 100

function LoadingLeaderboard() {
  const { friends } = useTexts()
  return (
    <div className={styles.page}>
      <output className={styles.loading}>{friends.counting}</output>
      <Card>
        <GhostRow>
          <GhostBadge />
        </GhostRow>
      </Card>
      <Card className={styles.rows}>
        {Array.from({ length: GHOST_ROWS }, (_, place) => (
          <GhostRow key={place}>
            <GhostBadge />
          </GhostRow>
        ))}
      </Card>
    </div>
  )
}

type LeaderboardProps<Data> = {
  readonly title: string
  readonly rule: string
  readonly query: UseQueryResult<Data>
  readonly children: (data: Data) => ReactNode
}

function Leaderboard<Data>({ title, rule, query, children }: LeaderboardProps<Data>) {
  const goBack = useGoBack(PATHS.activity)
  return (
    <Screen title={title} onBack={goBack} aboveBar info={{ title, text: rule }}>
      <Loaded query={query} loading={<LoadingLeaderboard />}>
        {(data) => <div className={styles.page}>{children(data)}</div>}
      </Loaded>
    </Screen>
  )
}

function LookForFriends() {
  const { friends } = useTexts()
  return (
    <Card>
      <EmptyMessage title={friends.aloneTitle}>
        <div className={styles.choices}>
          <ShareMyLink button={friends.share} />
          <ButtonLink variant="secondary" to={PATHS.findFriend}>
            <Search aria-hidden="true" />
            {friends.search}
          </ButtonLink>
        </div>
      </EmptyMessage>
    </Card>
  )
}

export function FriendsLeaderboardPage() {
  const { friends } = useTexts()
  return (
    <Leaderboard
      title={friends.friendsLeaderboard}
      rule={friends.leaderboardRule}
      query={useLeaderboard()}
    >
      {(piles) => {
        if (piles.length <= 1) return <LookForFriends />
        const places = rankPiles(piles)
        return (
          <>
            <MyPlace places={places} among={friends.amongFriends} risesAs="friendsRank" />
            <Ranking
              title={friends.yourFriends}
              risesAs="friendsBeers"
              places={places}
              seeWhole={friends.seeAllPlaces(places.length)}
            />
          </>
        )
      }}
    </Leaderboard>
  )
}

export function WorldLeaderboardPage() {
  const { friends } = useTexts()
  return (
    <Leaderboard
      title={friends.worldLeaderboard}
      rule={friends.worldLeaderboardRule}
      query={useWorldLeaderboard()}
    >
      {(places) =>
        places.length === 0 ? (
          <Card>
            <p className={styles.nobody}>{friends.nobodyInTheWorld}</p>
          </Card>
        ) : (
          <>
            <MyPlace places={places} among={friends.inTheWorld} risesAs="worldRank" />
            <Ranking
              title={friends.world}
              risesAs="worldBeers"
              places={places}
              seeWhole={
                places.length < FIRST_OF_THE_WORLD
                  ? friends.seeAllPlaces(places.length)
                  : friends.seeFirstPlaces(FIRST_OF_THE_WORLD)
              }
            />
          </>
        )
      }
    </Leaderboard>
  )
}
