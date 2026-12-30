import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import type { Usage, WeekOfUse } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import pages from './AdminPages.module.css'
import styles from './UsagePage.module.css'
import { useUsage } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const MEASURES = [
  'memberCount',
  'scanCount',
  'addedBeerCount',
  'followCount',
  'sentBeerCount',
] as const

const GHOST_RATIOS = [0.3, 0.55, 0.45, 0.8, 0.65, 1]

type Measure = (typeof MEASURES)[number]

type WeekBarProps = {
  readonly startsOn: string
  readonly count: number
  readonly best: number
}

function WeekBar({ startsOn, count, best }: WeekBarProps) {
  const { usage } = usePageTexts()
  const { countOnly } = useAdminTexts()
  const ratio = best === 0 ? 0 : count / best
  return (
    <li className={styles.week}>
      <strong>{countOnly(count)}</strong>
      <span className={styles.bar} style={{ '--ratio': ratio }} aria-hidden="true" />
      <time dateTime={startsOn}>{usage.day(new Date(startsOn))}</time>
    </li>
  )
}

type MeasureCardProps = {
  readonly measure: Measure
  readonly children: ReactNode
}

function MeasureCard({ measure, children }: MeasureCardProps) {
  const { usage } = usePageTexts()
  return (
    <Card as="section">
      <h2 className={pages.heading}>{usage.measures[measure]}</h2>
      {children}
    </Card>
  )
}

type WeekBarsProps = {
  readonly measure: Measure
  readonly weeks: readonly WeekOfUse[]
}

function WeekBars({ measure, weeks }: WeekBarsProps) {
  const { usage } = usePageTexts()
  const best = Math.max(...weeks.map((week) => week[measure]))
  return (
    <ol className={styles.weeks} aria-label={usage.measures[measure]}>
      {weeks.map((week) => (
        <WeekBar key={week.startsOn} startsOn={week.startsOn} count={week[measure]} best={best} />
      ))}
    </ol>
  )
}

function GhostWeekBars() {
  return (
    <div className={styles.weeks}>
      {GHOST_RATIOS.map((ratio) => (
        <div key={ratio} className={clsx(styles.week, styles.ghostWeek)}>
          <GhostLine />
          <span className={styles.ghostBar} style={{ '--ratio': ratio }} />
          <GhostLine length="long" />
        </div>
      ))}
    </div>
  )
}

function GhostUsage() {
  return (
    <Ghosts>
      <div className={styles.measures}>
        {MEASURES.map((measure) => (
          <MeasureCard key={measure} measure={measure}>
            <GhostWeekBars />
          </MeasureCard>
        ))}
      </div>
    </Ghosts>
  )
}

function ReturningMembers({ joinedCount, returnedCount }: Readonly<Omit<Usage, 'weeks'>>) {
  const { usage } = usePageTexts()
  return (
    <Card as="section">
      <WithInfo info={{ title: usage.returning, text: usage.returningInfo }}>
        <h2 className={pages.heading}>{usage.returning}</h2>
      </WithInfo>
      {joinedCount === 0 ? (
        <p>{usage.nobodyYet}</p>
      ) : (
        <p className={styles.figure}>{usage.returned(returnedCount, joinedCount)}</p>
      )}
    </Card>
  )
}

export function UsagePage() {
  const { admin } = useTexts()
  const { usage } = usePageTexts()
  return (
    <Screen
      title={admin.usage}
      info={{ title: admin.usage, text: usage.info }}
      onBack={useGoBack(PATHS.reviews)}
    >
      <Loaded query={useUsage()} loading={<GhostUsage />}>
        {({ weeks, ...returning }) => (
          <div className={styles.measures}>
            {MEASURES.map((measure) => (
              <MeasureCard key={measure} measure={measure}>
                <WeekBars measure={measure} weeks={weeks} />
              </MeasureCard>
            ))}
            <ReturningMembers {...returning} />
          </div>
        )}
      </Loaded>
    </Screen>
  )
}
