import { clsx } from 'clsx'
import { NavLink } from 'react-router'
import { fittingOnOneLine } from '@/shared/fittingWords'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import surfaceStyles from '@/styles/surface.module.css'
import styles from './PeopleCounts.module.css'
import { useFollowers, useFollowing } from './useFriends'

const UNKNOWN = '\u00a0'
const SEVERAL = 2

type PeopleCountProps = {
  readonly to: string
  readonly count: number | undefined
  readonly noun: string
  readonly replace: boolean
}

function PeopleCount({ to, count, noun, replace }: PeopleCountProps) {
  const { common } = useTexts()
  const value = count === undefined ? UNKNOWN : common.number(count)
  return (
    <NavLink className={() => clsx(surfaceStyles.raised, styles.count)} to={to} replace={replace}>
      <span className={styles.words} style={fittingOnOneLine(value, noun)}>
        <strong className={styles.number}>{value}</strong>{' '}
        <span className={styles.noun}>{noun}</span>
      </span>
    </NavLink>
  )
}

export function PeopleCounts({ place }: { readonly place: 'profile' | 'page' }) {
  const { friends } = useTexts()
  const following = useFollowing().data?.filter(({ followed }) => followed).length
  const followers = useFollowers().data?.length
  const isOnPage = place === 'page'
  return (
    <nav
      className={clsx(styles.counts, !isOnPage && styles.onProfile)}
      aria-label={friends.people}
      data-surface={isOnPage ? undefined : 'light'}
    >
      <PeopleCount
        to={PATHS.following}
        count={following}
        noun={friends.following(following ?? SEVERAL)}
        replace={isOnPage}
      />
      <PeopleCount
        to={PATHS.followers}
        count={followers}
        noun={friends.followers(followers ?? SEVERAL)}
        replace={isOnPage}
      />
    </nav>
  )
}
