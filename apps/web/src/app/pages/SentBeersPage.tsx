import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { StatusTag } from '@/features/admin/StatusTag'
import { useDayName } from '@/features/admin/useDayName'
import lineStyles from '@/features/collection/BeerLine.module.css'
import { useCollection } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { useOwnAdditions } from '@/features/profile/useOwnAdditions'
import type { OwnAddition, ReviewStatus } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import { useCurrentTime } from '@/shared/useCurrentTime'
import { useGoBack } from '@/shared/useGoBack'
import styles from './SentBeersPage.module.css'

const TONES = {
  toCheck: 'waiting',
  approved: 'good',
  rejected: 'bad',
} as const satisfies Record<ReviewStatus, string>

type SentBeerProps = {
  readonly addition: OwnAddition
  readonly day: string
  readonly isOwned: boolean
}

function SentBeer({ addition, day, isOwned }: SentBeerProps) {
  const { sentBeers } = useTexts()
  const { beerId, beerName, kind, status } = addition
  const facts = (
    <span className={styles.words}>
      <span className={lineStyles.name}>{beerName ?? sentBeers.deleted}</span>
      <span className={styles.state}>
        <StatusTag tone={TONES[status]}>{sentBeers.statuses[status]}</StatusTag>
        <span>{sentBeers.sent[kind](day)}</span>
      </span>
    </span>
  )
  return (
    <li className={styles.row}>
      {isOwned && beerId !== null ? (
        <Link className={styles.facts} to={beerPath(beerId)}>
          {facts}
          <ChevronRight className={styles.chevron} aria-hidden="true" />
        </Link>
      ) : (
        <div className={styles.facts}>{facts}</div>
      )}
    </li>
  )
}

export function SentBeersPage() {
  const { common, sentBeers } = useTexts()
  const goBack = useGoBack(PATHS.profile)
  const additions = useOwnAdditions()
  const { collection } = useCollection()
  const dayName = useDayName(useCurrentTime(additions.dataUpdatedAt))
  const owned = new Set(collection?.beers.map(({ id }) => id))
  return (
    <Screen
      title={sentBeers.title}
      info={{ ariaLabel: common.about(sentBeers.title), text: sentBeers.checked }}
      onBack={goBack}
    >
      <Loaded query={additions} loading={<LoadingMembers />}>
        {(latest) => (
          <div className={styles.section}>
            {latest.length === 0 && <p className={styles.empty}>{sentBeers.empty}</p>}
            <ul className={styles.list} aria-label={sentBeers.title}>
              {latest.map((addition) => (
                <SentBeer
                  key={addition.id}
                  addition={addition}
                  day={dayName(addition.addedAt)}
                  isOwned={addition.beerId !== null && owned.has(addition.beerId)}
                />
              ))}
            </ul>
          </div>
        )}
      </Loaded>
    </Screen>
  )
}
