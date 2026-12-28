import {
  Laptop,
  LogOut,
  MonitorSmartphone,
  Smartphone,
  Tablet,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Problem } from '@/features/account/Problem'
import { StatusTag } from '@/features/admin/StatusTag'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { DeviceSystem, OwnSession } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './DevicesPage.module.css'
import { useCloseOwnSession, useOwnSessions } from './useOwnSessions'

const ICONS: Record<DeviceSystem, LucideIcon> = {
  iphone: Smartphone,
  android: Smartphone,
  ipad: Tablet,
  macOrIpad: Laptop,
  mac: Laptop,
  windows: Laptop,
  chromeOs: Laptop,
  linux: Laptop,
}

function nameOf({ system, browser }: OwnSession, texts: PageTexts['devices']): string {
  const known = [system && texts.systems[system], browser && texts.browsers[browser]]
  return known.filter((name) => name !== null).join(', ') || texts.unknown
}

function pastDay(day: string, now: Date): Date {
  const noon = new Date(`${day}T12:00:00`)
  return noon > now ? now : noon
}

type DeviceProps = {
  readonly session: OwnSession
  readonly now: Date
  readonly onDisconnect: () => void
}

function Device({ session, now, onDisconnect }: DeviceProps) {
  const { devices } = usePageTexts()
  const { system, openedAt, lastUsedOn, isCurrent } = session
  const Icon = system === null ? MonitorSmartphone : ICONS[system]
  const name = nameOf(session, devices)
  return (
    <li className={styles.row}>
      <Icon className={styles.icon} aria-hidden="true" />
      <div className={styles.words}>
        <span className={styles.name}>{name}</span>
        {isCurrent && (
          <span>
            <StatusTag tone="good">{devices.current}</StatusTag>
          </span>
        )}
        {!isCurrent && lastUsedOn !== null && (
          <span>{devices.lastVisit(pastDay(lastUsedOn, now), now)}</span>
        )}
        <span>{devices.signedInOn(new Date(openedAt))}</span>
      </div>
      {!isCurrent && (
        <IconButton
          icon={LogOut}
          ariaLabel={devices.disconnectOne(name)}
          variant="danger"
          onClick={onDisconnect}
        />
      )}
    </li>
  )
}

export function DevicesPage() {
  const { common, settings } = useTexts()
  const { devices } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  const sessions = useOwnSessions()
  const closing = useCloseOwnSession()
  const [asked, setAsked] = useState<OwnSession | null>(null)

  const keep = () => {
    if (closing.isPending) return
    setAsked(null)
    closing.reset()
  }

  return (
    <Screen
      title={settings.devices}
      info={{ ariaLabel: common.about(settings.devices), text: devices.info }}
      onBack={goBack}
    >
      <Loaded query={sessions} loading={<LoadingMembers />}>
        {(latest) => (
          <ul className={styles.list} aria-label={settings.devices}>
            {latest.map((session) => (
              <Device
                key={session.id}
                session={session}
                now={new Date(sessions.dataUpdatedAt)}
                onDisconnect={() => setAsked(session)}
              />
            ))}
          </ul>
        )}
      </Loaded>
      <Sheet
        open={asked !== null}
        title={devices.question}
        closeLabel={common.close}
        onClose={keep}
      >
        {asked && (
          <div className={styles.choice}>
            <p>{devices.text(nameOf(asked, devices))}</p>
            <Problem error={closing.error} />
            <Button
              variant="danger"
              fullWidth
              loading={closing.isPending}
              onClick={() => closing.mutate(asked.id, { onSuccess: () => setAsked(null) })}
            >
              {devices.disconnect}
            </Button>
            <Button variant="secondary" fullWidth disabled={closing.isPending} onClick={keep}>
              {devices.keep}
            </Button>
          </div>
        )}
      </Sheet>
    </Screen>
  )
}
