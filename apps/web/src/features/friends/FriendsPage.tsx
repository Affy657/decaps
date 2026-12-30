import { Globe, Search, Users, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Pile } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS, WORLD_SECTION } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { EmptyMessage } from './EmptyPanel'
import styles from './FriendsPage.module.css'
import { GhostBadge } from './GhostBadge'
import { GhostRow } from './GhostRow'
import { Loaded } from './Loaded'
import { MyPlaces } from './MyPlaces'
import { rankPiles } from './ranking'
import { Ranking } from './Ranking'
import { Screen } from './Screen'
import { ShareMyLink } from './ShareMyLink'
import { useLeaderboard, useWorldLeaderboard } from './useFriends'

const GHOST_ROWS = 5
const FIRST_OF_THE_WORLD = 100

type SectionProps = {
  readonly id?: string
  readonly icon: LucideIcon
  readonly title: string
  readonly children: ReactNode
}

function Section({ id, icon: Icon, title, children }: SectionProps) {
  return (
    <section id={id} className={styles.section}>
      <h2 className={styles.heading}>
        <Icon className={styles.icon} aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  )
}

function GhostRanking() {
  return (
    <Card className={styles.rows}>
      {Array.from({ length: GHOST_ROWS }, (_, place) => (
        <GhostRow key={place}>
          <GhostBadge />
        </GhostRow>
      ))}
    </Card>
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

function LoadingRankings() {
  const { friends } = useTexts()
  return (
    <div className={styles.page}>
      <output className={styles.loading}>{friends.counting}</output>
      <GhostRanking />
      <GhostRanking />
    </div>
  )
}

function FriendsRanking({ piles }: { readonly piles: readonly Pile[] }) {
  const { friends } = useTexts()
  return (
    <Section icon={Users} title={friends.yourFriends}>
      {piles.length > 1 ? (
        <Ranking
          name="leaderboard"
          title={friends.yourFriends}
          places={rankPiles(piles)}
          seeWhole={friends.seeAllPlaces(piles.length)}
        />
      ) : (
        <LookForFriends />
      )}
    </Section>
  )
}

function WorldRanking() {
  const { friends } = useTexts()
  return (
    <Section id={WORLD_SECTION} icon={Globe} title={friends.world}>
      <Loaded query={useWorldLeaderboard()} loading={<GhostRanking />}>
        {(places) =>
          places.length > 0 ? (
            <Ranking
              name="world"
              title={friends.world}
              places={places}
              seeWhole={
                places.length < FIRST_OF_THE_WORLD
                  ? friends.seeAllPlaces(places.length)
                  : friends.seeFirstPlaces(FIRST_OF_THE_WORLD)
              }
            />
          ) : (
            <Card>
              <p className={styles.nobody}>{friends.nobodyInTheWorld}</p>
            </Card>
          )
        }
      </Loaded>
    </Section>
  )
}

export function FriendsPage() {
  const { friends } = useTexts()
  const goBack = useGoBack(PATHS.activity)
  return (
    <Screen
      title={friends.leaderboard}
      onBack={goBack}
      aboveBar
      info={{ title: friends.leaderboard, text: friends.leaderboardRule }}
    >
      <Loaded query={useLeaderboard()} loading={<LoadingRankings />}>
        {(piles) => (
          <div className={styles.page}>
            <MyPlaces />
            <FriendsRanking piles={piles} />
            <WorldRanking />
          </div>
        )}
      </Loaded>
    </Screen>
  )
}
