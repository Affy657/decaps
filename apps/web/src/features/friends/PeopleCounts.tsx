import { clsx } from 'clsx'
import { NavLink } from 'react-router'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './PeopleCounts.module.css'
import { useFollowers, useFollowing } from './useFriends'

const UNKNOWN = '\u00a0'

type PeopleCountProps = {
  readonly to: string
  readonly count: number | undefined
  readonly noun: string
  readonly replace: boolean
}

function PeopleCount({ to, count, noun, replace }: PeopleCountProps) {
  const { common } = useTexts()
  return (
    <NavLink className={() => styles.count} to={to} replace={replace}>
      <strong className={styles.number}>
        {count === undefined ? UNKNOWN : common.number(count)}
      </strong>{' '}
      {noun}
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
        noun={friends.following(following ?? 0)}
        replace={isOnPage}
      />
      <PeopleCount
        to={PATHS.followers}
        count={followers}
        noun={friends.followers(followers ?? 0)}
        replace={isOnPage}
      />
    </nav>
  )
}
