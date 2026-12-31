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
import { Fragment, useId, type ReactNode } from 'react'
import type { NotificationKind } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { Problem } from '@/shared/page/Problem'
import { GhostToggle, SettingsToggle } from '@/shared/page/SettingsRow'
import { ADDITION_KINDS, FRIEND_KINDS } from './notificationKinds'
import styles from './NotificationKinds.module.css'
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

type KindRow = {
  readonly kind: NotificationKind
  readonly icon: LucideIcon
  readonly label: string
}

type KindGroupProps = {
  readonly title: string
  readonly kinds: readonly NotificationKind[]
  readonly disabled?: boolean
  readonly children: (row: KindRow) => ReactNode
}

function KindGroup({ title, kinds, disabled = false, children }: KindGroupProps) {
  const { notifications } = usePageTexts()
  const titleId = useId()
  return (
    <section className={styles.group}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <fieldset className={styles.kinds} aria-labelledby={titleId} disabled={disabled}>
        <Card className={styles.rows}>
          {kinds.map((kind) => (
            <Fragment key={kind}>
              {children({ kind, icon: KIND_ICONS[kind], label: notifications.kinds[kind] })}
            </Fragment>
          ))}
        </Card>
      </fieldset>
    </section>
  )
}

function KindGroups(rows: Pick<KindGroupProps, 'disabled' | 'children'>) {
  const { notifications } = usePageTexts()
  return (
    <>
      <KindGroup {...rows} title={notifications.friends} kinds={FRIEND_KINDS} />
      <KindGroup {...rows} title={notifications.additions} kinds={ADDITION_KINDS} />
    </>
  )
}

type NotificationKindsProps = {
  readonly muted: readonly NotificationKind[]
  readonly disabled: boolean
}

export function NotificationKinds({ muted, disabled }: NotificationKindsProps) {
  const { mutate, error } = useMuteNotifications()
  const change = (kind: NotificationKind) => (rings: boolean) => {
    const others = muted.filter((other) => other !== kind)
    mutate(rings ? others : [...others, kind])
  }
  return (
    <>
      <KindGroups disabled={disabled}>
        {({ kind, icon, label }) => (
          <SettingsToggle
            icon={icon}
            label={label}
            on={!muted.includes(kind)}
            onChange={change(kind)}
          />
        )}
      </KindGroups>
      {error !== null && (
        <Card>
          <Problem error={error} />
        </Card>
      )}
    </>
  )
}

export function GhostNotificationKinds() {
  return (
    <Ghosts>
      <div className={styles.ghosts}>
        <KindGroups>{({ icon, label }) => <GhostToggle icon={icon} label={label} />}</KindGroups>
      </div>
    </Ghosts>
  )
}
