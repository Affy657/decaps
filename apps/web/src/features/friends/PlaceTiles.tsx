import { Globe, Trophy, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS, worldLeaderboardPath } from '@/shared/paths'
import styles from './PlaceTiles.module.css'
import { RankFigure } from './RankFigure'
import { useMyRanks } from './useMyRanks'

type PlaceTileProps = {
  readonly to: string
  readonly icon: LucideIcon
  readonly rank: number | null
  readonly among: string
  readonly title: string
}

function PlaceTile({ to, icon: Icon, rank, among, title }: PlaceTileProps) {
  return (
    <Link className={styles.tile} to={to} data-surface="light">
      <Icon className={styles.icon} aria-hidden="true" />
      {rank === null ? title : <RankFigure rank={rank}>{among}</RankFigure>}
    </Link>
  )
}

export function PlaceTiles() {
  const { friends } = useTexts()
  const { amongFriends, inTheWorld } = useMyRanks()
  return (
    <nav className={styles.tiles} aria-label={friends.leaderboard}>
      <PlaceTile
        to={PATHS.friends}
        icon={Trophy}
        rank={amongFriends}
        among={friends.amongFriends}
        title={friends.yourFriends}
      />
      <PlaceTile
        to={worldLeaderboardPath}
        icon={Globe}
        rank={inTheWorld}
        among={friends.inTheWorld}
        title={friends.world}
      />
    </nav>
  )
}
