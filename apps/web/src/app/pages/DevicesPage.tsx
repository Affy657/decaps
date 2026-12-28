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
import { useCloseSessions, useOwnSessions, type ClosedSessions } from './useOwnSessions'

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

const othersAmong = (sessions: readonly OwnSession[]) =>
  sessions.filter(({ isCurrent }) => !isCurrent)

function questionAbout(
  closed: ClosedSessions | null,
  sessions: readonly OwnSession[],
  texts: PageTexts['devices'],
) {
  if (closed === 'others') {
    const { questionOthers, textOthers, keepOthers } = texts
    return {
      title: questionOthers,
      text: textOthers(othersAmong(sessions).length),
      keep: keepOthers,
    }
  }
  const text = closed === null ? '' : texts.text(nameOf(closed, texts))
  return { title: texts.question, text, keep: texts.keep }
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

type DevicesProps = {
  readonly sessions: readonly OwnSession[]
  readonly now: Date
  readonly onDisconnect: (closed: ClosedSessions) => void
}

function Devices({ sessions, now, onDisconnect }: DevicesProps) {
  const { settings } = useTexts()
  const { devices } = usePageTexts()
  return (
    <div className={styles.page}>
      <ul className={styles.list} aria-label={settings.devices}>
        {sessions.map((session) => (
          <Device
            key={session.id}
            session={session}
            now={now}
            onDisconnect={() => onDisconnect(session)}
          />
        ))}
      </ul>
      {othersAmong(sessions).length > 1 && (
        <Button variant="secondary" fullWidth onClick={() => onDisconnect('others')}>
          {devices.disconnectOthers}
        </Button>
      )}
    </div>
  )
}

export function DevicesPage() {
  const { common, settings } = useTexts()
  const { devices } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  const sessions = useOwnSessions()
  const closing = useCloseSessions()
  const [asked, setAsked] = useState<ClosedSessions | null>(null)
  const question = questionAbout(asked, sessions.data ?? [], devices)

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
          <Devices
            sessions={latest}
            now={new Date(sessions.dataUpdatedAt)}
            onDisconnect={setAsked}
          />
        )}
      </Loaded>
      <Sheet open={asked !== null} title={question.title} closeLabel={common.close} onClose={keep}>
        {asked && (
          <div className={styles.choice}>
            <p>{question.text}</p>
            <Problem error={closing.error} />
            <Button
              variant="danger"
              fullWidth
              loading={closing.isPending}
              onClick={() => closing.mutate(asked, { onSuccess: () => setAsked(null) })}
            >
              {devices.disconnect}
            </Button>
            <Button variant="secondary" fullWidth disabled={closing.isPending} onClick={keep}>
              {question.keep}
            </Button>
          </div>
        )}
      </Sheet>
    </Screen>
  )
}
