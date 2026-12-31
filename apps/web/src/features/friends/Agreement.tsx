import { clsx } from 'clsx'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { WithInfo } from '@/shared/components/WithInfo/WithInfo'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { useTexts } from '@/shared/i18n/useTexts'
import surfaceStyles from '@/styles/surface.module.css'
import {
  commonTastesOf,
  FEWEST_RATED_BEERS,
  PERCENT_LOST_PER_STAR,
  type CommonTastes,
} from './agreement'
import styles from './Agreement.module.css'
import { useMemberCollection } from './useFriends'

function AgreementBar({ tastes }: { readonly tastes: CommonTastes | null }) {
  const { comparison } = useTexts()
  if (tastes === null) return <p className={styles.few}>{comparison.fewRatings}</p>
  return (
    <div className={styles.measure}>
      <ProgressBar ratio={tastes.agreement / 100} ariaLabel={comparison.tastes} />
      <strong className={styles.percent}>{comparison.agreement(tastes.agreement)}</strong>
    </div>
  )
}

export function Agreement({ username }: { readonly username: string }) {
  const { comparison } = useTexts()
  const mine = useCollectionQuery()
  const theirs = useMemberCollection(username)
  const both = mine.data && theirs.data && { mine: mine.data.beers, theirs: theirs.data }
  if (!both && (mine.isError || theirs.isError)) return null
  const rule = {
    title: comparison.tastes,
    text: comparison.tastesRule(FEWEST_RATED_BEERS, PERCENT_LOST_PER_STAR),
  }
  return (
    <div className={clsx(surfaceStyles.raised, styles.agreement)} data-surface="light">
      {both && (
        <WithInfo info={rule}>
          <AgreementBar tastes={commonTastesOf(both.mine, both.theirs)} />
        </WithInfo>
      )}
    </div>
  )
}
