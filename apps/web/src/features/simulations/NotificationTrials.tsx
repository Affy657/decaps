import { Bell } from 'lucide-react'
import { Problem } from '@/features/account/Problem'
import { SettingsRow } from '@/features/account/SettingsRow'
import { isProofMissing } from '@/features/admin/recentProof'
import type { NotificationKind } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import styles from './SimulationSheet.module.css'
import { useNotificationTrial } from './useNotificationTrial'

const KINDS: readonly NotificationKind[] = [
  'newFollower',
  'cheerReceived',
  'beerReceived',
  'beerTasted',
  'additionApproved',
  'photoApproved',
  'changeApproved',
]

type NotificationTrialsProps = {
  readonly texts: PageTexts['simulations']['notifications']
  readonly onProve: () => void
}

export function NotificationTrials({ texts, onProve }: NotificationTrialsProps) {
  const { mutate, data: trial, error, isPending } = useNotificationTrial()
  return (
    <div className={styles.trials}>
      <div className={styles.outcome}>
        <output>
          {isPending && texts.leaving}
          {trial !== undefined && texts.outcome(trial)}
        </output>
        <Problem error={error} />
        {isProofMissing(error) && (
          <Button fullWidth onClick={onProve}>
            {texts.prove}
          </Button>
        )}
      </div>
      <fieldset className={styles.cases} disabled={isPending}>
        {KINDS.map((kind) => (
          <SettingsRow
            key={kind}
            icon={Bell}
            label={texts.kinds[kind]}
            onClick={() => mutate(kind)}
          />
        ))}
      </fieldset>
    </div>
  )
}
