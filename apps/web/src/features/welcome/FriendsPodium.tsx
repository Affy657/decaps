import { clsx } from 'clsx'
import { PileOfCaps } from '@/features/beers/PileOfCaps'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import styles from './FriendsPodium.module.css'

const PLACES = [
  { username: 'Manon', badgeColor: 'red', tier: 'silver', beers: 31, capCount: 3 },
  { username: 'Lucas', badgeColor: 'green', tier: 'gold', beers: 42, capCount: 4 },
  { username: 'Zoé', badgeColor: 'amber', tier: 'copper', beers: 18, capCount: 2 },
] as const
const WINNER = 'Lucas'

export function FriendsPodium() {
  return (
    <div className={styles.podium}>
      {PLACES.map(({ username, badgeColor, tier, beers, capCount }) => (
        <span key={username} className={styles.place}>
          <span className={clsx(styles.badge, username === WINNER && styles.winner)}>
            <MemberBadge member={{ username, badgeColor, tier, photo: null }} />
          </span>
          <strong className={styles.count}>{beers}</strong>
          <PileOfCaps color="brown" capCount={capCount} />
          <span className={styles.name}>{username}</span>
        </span>
      ))}
    </div>
  )
}
