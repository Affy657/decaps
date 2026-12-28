import { ShieldAlert, UserX } from 'lucide-react'
import { useState } from 'react'
import { SettingsToggle } from '@/features/account/SettingsRow'
import { useProfile } from '@/features/account/useProfile'
import type { MemberAdditions, Strike, StrikeReason } from '@/shared/api/client'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import pages from './AdminPages.module.css'
import { AdminRow } from './AdminRow'
import { ConfirmedAction } from './ConfirmedAction'
import styles from './MemberStrikes.module.css'
import { StrikeChoice } from './StrikeChoice'
import { useGiveStrike, useTakeBackStrike } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

const REASONS = [
  'fakeBeer',
  'falseInformation',
  'offTopicPhoto',
  'offensiveContent',
  'abusiveReports',
] as const

function GivenStrike({ member, strike }: { readonly member: string; readonly strike: Strike }) {
  const { strikes } = useTexts()
  const admin = useAdminTexts()
  const removal = useTakeBackStrike(member)
  const { id, reason, beerName, givenAt, expiresAt } = strike
  return (
    <AdminRow
      picture={
        <Cap tone="red">
          <ShieldAlert className={pages.icon} aria-hidden="true" />
        </Cap>
      }
      title={strikes.about(strikes.reasons[reason], beerName)}
      detail={admin.strikeDates(new Date(givenAt), new Date(expiresAt))}
    >
      <ConfirmedAction
        texts={admin.takeBackStrike}
        change={removal}
        variant="ghostDanger"
        onConfirm={() => removal.mutate(id)}
      />
    </AdminRow>
  )
}

type MemberStrikesProps = { readonly member: MemberAdditions }

type StrikeDraft = {
  readonly strike: string
  readonly reason: StrikeReason | null
  readonly isSerious: boolean
}

const emptyDraft = (): StrikeDraft => ({
  strike: crypto.randomUUID(),
  reason: null,
  isSerious: false,
})

function GiveStrike({ member }: MemberStrikesProps) {
  const admin = useAdminTexts()
  const { username, nextStrike } = member
  const gift = useGiveStrike(username)
  const [draft, setDraft] = useState<StrikeDraft>(emptyDraft)
  const { reason, isSerious } = draft
  return (
    <ConfirmedAction
      texts={{ ...admin.giveStrike, question: admin.giveStrike.question(username) }}
      change={gift}
      variant="danger"
      disabled={reason === null}
      onConfirm={() => {
        if (reason !== null) gift.mutate({ ...draft, reason })
      }}
    >
      <StrikeChoice
        member={username}
        reasons={REASONS}
        noneLabel={admin.chooseReason}
        value={reason}
        isSerious={isSerious}
        onChange={(chosen) => setDraft({ ...draft, reason: chosen })}
      />
      {nextStrike !== 'accountSuspended' && (
        <SettingsToggle
          icon={UserX}
          label={admin.suspendNow}
          on={isSerious}
          onChange={(on) => setDraft({ ...draft, isSerious: on })}
        />
      )}
    </ConfirmedAction>
  )
}

export function MemberStrikes({ member }: MemberStrikesProps) {
  const admin = useAdminTexts()
  const { data: profile } = useProfile()
  const { username, strikes, deletionAt } = member
  if (profile?.username === username) return null
  return (
    <section className={pages.section}>
      <h2 className={pages.heading}>{admin.strikes}</h2>
      {strikes.length === 0 ? (
        <p>{admin.noStrike}</p>
      ) : (
        <ul className={pages.list} aria-label={admin.strikes}>
          {strikes.map((strike) => (
            <GivenStrike key={strike.id} member={username} strike={strike} />
          ))}
        </ul>
      )}
      {deletionAt === null && (
        <div className={styles.give}>
          <GiveStrike key={strikes.length} member={member} />
        </div>
      )}
    </section>
  )
}
