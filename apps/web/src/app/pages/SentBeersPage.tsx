import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { StatusTag } from '@/features/admin/StatusTag'
import { useDayName } from '@/features/admin/useDayName'
import lineStyles from '@/features/collection/BeerLine.module.css'
import { useCollection } from '@/features/collection/useCollection'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import { useOwnAdditions } from '@/features/profile/useOwnAdditions'
import type { OwnAddition, ReviewStatus } from '@/shared/api/client'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerPath, PATHS } from '@/shared/paths'
import { placesOf } from '@/shared/placesOf'
import { useCurrentTime } from '@/shared/useCurrentTime'
import { useGoBack } from '@/shared/useGoBack'
import textStyles from '@/styles/text.module.css'
import styles from './SentBeersPage.module.css'

const TONES = {
  toCheck: 'waiting',
  approved: 'good',
  rejected: 'bad',
} as const satisfies Record<ReviewStatus, string>

const GHOST_ROWS = 6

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
      <span className={clsx(textStyles.clamped, lineStyles.name)}>
        {beerName ?? sentBeers.deleted}
      </span>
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
          <ChevronRight aria-hidden="true" />
        </Link>
      ) : (
        <div className={styles.facts}>{facts}</div>
      )}
    </li>
  )
}

function GhostSentBeers() {
  return (
    <Ghosts>
      <div className={styles.section}>
        {placesOf(GHOST_ROWS).map((place) => (
          <div key={place} className={styles.row}>
            <div className={styles.facts}>
              <span className={styles.words}>
                <span className={clsx(textStyles.clamped, lineStyles.name)}>
                  <GhostLine length="long" />
                </span>
                <span className={styles.state}>
                  <span className={styles.ghostTag}>
                    <GhostButton shape="chip" />
                  </span>
                  <GhostLine />
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </Ghosts>
  )
}

export function SentBeersPage() {
  const { sentBeers } = useTexts()
  const goBack = useGoBack(PATHS.profile)
  const additions = useOwnAdditions()
  const { collection } = useCollection()
  const dayName = useDayName(useCurrentTime(additions.dataUpdatedAt))
  const owned = new Set(collection?.beers.map(({ id }) => id))
  return (
    <Screen
      title={sentBeers.title}
      info={{ title: sentBeers.title, text: sentBeers.checked }}
      onBack={goBack}
    >
      <Loaded query={additions} loading={<GhostSentBeers />}>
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
