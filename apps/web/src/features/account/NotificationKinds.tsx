import {
  BadgeCheck,
  Beer,
  Camera,
  FilePenLine,
  PartyPopper,
  Send,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { useId } from 'react'
import type { NotificationKind } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { ADDITION_KINDS, FRIEND_KINDS } from './notificationKinds'
import styles from './NotificationKinds.module.css'
import { Problem } from './Problem'
import { SettingsToggle } from './SettingsRow'
import { useMuteNotifications } from './useMutedNotifications'

const KIND_ICONS: Readonly<Record<NotificationKind, LucideIcon>> = {
  newFollower: UserPlus,
  cheerReceived: PartyPopper,
  beerReceived: Send,
  beerTasted: Beer,
  additionApproved: BadgeCheck,
  photoApproved: Camera,
  changeApproved: FilePenLine,
}

type KindGroupProps = {
  readonly title: string
  readonly kinds: readonly NotificationKind[]
  readonly muted: readonly NotificationKind[]
  readonly disabled: boolean
  readonly onChange: (muted: readonly NotificationKind[]) => void
}

function KindGroup({ title, kinds, muted, disabled, onChange }: KindGroupProps) {
  const { notifications } = usePageTexts()
  const titleId = useId()
  const change = (kind: NotificationKind) => (rings: boolean) => {
    const others = muted.filter((other) => other !== kind)
    onChange(rings ? others : [...others, kind])
  }
  return (
    <section className={styles.group}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <fieldset className={styles.kinds} aria-labelledby={titleId} disabled={disabled}>
        <Card className={styles.rows}>
          {kinds.map((kind) => (
            <SettingsToggle
              key={kind}
              icon={KIND_ICONS[kind]}
              label={notifications.kinds[kind]}
              on={!muted.includes(kind)}
              onChange={change(kind)}
            />
          ))}
        </Card>
      </fieldset>
    </section>
  )
}

type NotificationKindsProps = Pick<KindGroupProps, 'muted' | 'disabled'>

export function NotificationKinds(choice: NotificationKindsProps) {
  const { notifications } = usePageTexts()
  const { mutate, error } = useMuteNotifications()
  return (
    <>
      <KindGroup {...choice} title={notifications.friends} kinds={FRIEND_KINDS} onChange={mutate} />
      <KindGroup
        {...choice}
        title={notifications.additions}
        kinds={ADDITION_KINDS}
        onChange={mutate}
      />
      {error !== null && (
        <Card>
          <Problem error={error} />
        </Card>
      )}
    </>
  )
}
