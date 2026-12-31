import { Bell } from 'lucide-react'
import { ADDITION_KINDS, FRIEND_KINDS } from '@/features/account/notificationKinds'
import { isProofMissing } from '@/features/admin/recentProof'
import { Button } from '@/shared/components/Button/Button'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { Problem } from '@/shared/page/Problem'
import { SettingsRow } from '@/shared/page/SettingsRow'
import styles from './SimulationSheet.module.css'
import { useNotificationTrial } from './useNotificationTrial'

type NotificationTrialsProps = {
  readonly texts: PageTexts['simulations']['notifications']
  readonly names: PageTexts['notifications']['kinds']
  readonly onProve: () => void
}

export function NotificationTrials({ texts, names, onProve }: NotificationTrialsProps) {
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
        {[...FRIEND_KINDS, ...ADDITION_KINDS].map((kind) => (
          <SettingsRow
            key={kind}
            icon={Bell}
            label={names[kind]}
            onClick={() => mutate({ kind, isSeveral: false })}
          />
        ))}
        <SettingsRow
          icon={Bell}
          label={texts.severalApproved}
          onClick={() => mutate({ kind: 'additionApproved', isSeveral: true })}
        />
      </fieldset>
    </div>
  )
}
