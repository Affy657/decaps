import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { Usage, WeekOfUse } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { WithInfo } from '@/shared/components/InfoBubble/InfoBubble'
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
  readonly weeks: readonly WeekOfUse[]
}

function MeasureCard({ measure, weeks }: MeasureCardProps) {
  const { usage } = usePageTexts()
  const best = Math.max(...weeks.map((week) => week[measure]))
  return (
    <Card as="section">
      <h2 className={pages.heading}>{usage.measures[measure]}</h2>
      <ol className={styles.weeks} aria-label={usage.measures[measure]}>
        {weeks.map((week) => (
          <WeekBar key={week.startsOn} startsOn={week.startsOn} count={week[measure]} best={best} />
        ))}
      </ol>
    </Card>
  )
}

function ReturningMembers({ joinedCount, returnedCount }: Readonly<Omit<Usage, 'weeks'>>) {
  const { common } = useTexts()
  const { usage } = usePageTexts()
  return (
    <Card as="section">
      <WithInfo info={{ ariaLabel: common.about(usage.returning), text: usage.returningInfo }}>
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
  const { admin, common } = useTexts()
  const { usage } = usePageTexts()
  return (
    <Screen
      title={admin.usage}
      info={{ ariaLabel: common.about(admin.usage), text: usage.info }}
      onBack={useGoBack(PATHS.reviews)}
    >
      <Loaded query={useUsage()} loading={<LoadingMembers />}>
        {({ weeks, ...returning }) => (
          <div className={styles.measures}>
            {MEASURES.map((measure) => (
              <MeasureCard key={measure} measure={measure} weeks={weeks} />
            ))}
            <ReturningMembers {...returning} />
          </div>
        )}
      </Loaded>
    </Screen>
  )
}
