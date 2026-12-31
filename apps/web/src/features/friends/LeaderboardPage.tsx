import { Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { WorldPlace } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import type { Statistic } from '@/shared/domain/statistic'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { EmptyMessage } from '@/shared/page/EmptyPanel'
import { Loaded } from '@/shared/page/Loaded'
import { Screen } from '@/shared/page/Screen'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { GhostPlace } from './GhostPlace'
import { GhostRanking } from './GhostRanking'
import styles from './LeaderboardPage.module.css'
import { MyPlace } from './MyPlace'
import { myRankAmong, rankPiles } from './ranking'
import { Ranking } from './Ranking'
import { ShareMyLink } from './ShareMyLink'
import { StatisticPicker } from './StatisticPicker'
import { useLeaderboard, useWorldLeaderboard, useWorldRanks } from './useFriends'
import { useStatistic } from './useStatistic'

const FIRST_OF_THE_WORLD = 100

function LoadingLeaderboard() {
  const { friends } = useTexts()
  return (
    <Ghosts text={friends.counting}>
      <div className={styles.page}>
        <GhostPlace />
        <GhostRanking />
      </div>
    </Ghosts>
  )
}

function LoadingRanking() {
  const { friends } = useTexts()
  return (
    <Ghosts text={friends.counting}>
      <div className={styles.underTop}>
        <GhostRanking />
      </div>
    </Ghosts>
  )
}

type LeaderboardProps = {
  readonly title: string
  readonly rule: string
  readonly children: ReactNode
}

function Leaderboard({ title, rule, children }: LeaderboardProps) {
  const goBack = useGoBack(PATHS.activity)
  return (
    <Screen title={title} onBack={goBack} aboveBar info={{ title, text: rule }}>
      {children}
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
  const { leaderboard } = usePageTexts()
  const { statistic, choose } = useStatistic()
  return (
    <Leaderboard title={friends.friendsLeaderboard} rule={leaderboard.rules[statistic]}>
      <Loaded query={useLeaderboard()} loading={<LoadingLeaderboard />}>
        {(piles) => {
          if (piles.length <= 1) {
            return (
              <div className={styles.page}>
                <LookForFriends />
              </div>
            )
          }
          const places = rankPiles(piles, statistic)
          return (
            <div className={styles.page}>
              <MyPlace
                places={myRankAmong(piles, statistic) === null ? [] : places}
                among={friends.amongFriends}
                risesAs={`friendsRank-${statistic}`}
              >
                <StatisticPicker
                  statistic={statistic}
                  rankIn={(other) => myRankAmong(piles, other)}
                  onChoose={choose}
                />
              </MyPlace>
              <Ranking
                key={statistic}
                title={friends.yourFriends}
                scope="friends"
                statistic={statistic}
                places={places}
                seeWhole={friends.seeAllPlaces(places.length)}
              />
            </div>
          )
        }}
      </Loaded>
    </Leaderboard>
  )
}

type WorldProps = {
  readonly places: readonly WorldPlace[]
  readonly statistic: Statistic
}

function World({ places, statistic }: WorldProps) {
  const { friends } = useTexts()
  if (places.length === 0) {
    return (
      <Card>
        <p className={styles.nobody}>{friends.nobodyInTheWorld}</p>
      </Card>
    )
  }
  return (
    <Ranking
      key={statistic}
      title={friends.world}
      scope="world"
      statistic={statistic}
      places={places}
      seeWhole={
        places.length < FIRST_OF_THE_WORLD
          ? friends.seeAllPlaces(places.length)
          : friends.seeFirstPlaces(FIRST_OF_THE_WORLD)
      }
    />
  )
}

export function WorldLeaderboardPage() {
  const { friends } = useTexts()
  const { leaderboard } = usePageTexts()
  const { statistic, choose } = useStatistic()
  const [areRanksAsked, setAreRanksAsked] = useState(false)
  const { data: ranks } = useWorldRanks(areRanksAsked)
  const query = useWorldLeaderboard(statistic)
  return (
    <Leaderboard
      title={friends.worldLeaderboard}
      rule={leaderboard.worldRule(leaderboard.rules[statistic])}
    >
      <div className={styles.top}>
        <MyPlace
          places={query.isLoading ? undefined : (query.data ?? [])}
          among={friends.inTheWorld}
          risesAs={`worldRank-${statistic}`}
        >
          <StatisticPicker
            statistic={statistic}
            rankIn={(other) => ranks?.[other] ?? null}
            onChoose={choose}
            onOpen={() => setAreRanksAsked(true)}
          />
        </MyPlace>
      </div>
      <Loaded query={query} loading={<LoadingRanking />}>
        {(places) => (
          <div className={styles.underTop}>
            <World places={places} statistic={statistic} />
          </div>
        )}
      </Loaded>
    </Leaderboard>
  )
}
