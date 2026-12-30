import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { Problem } from '@/features/account/Problem'
import { StatusTag } from '@/features/admin/StatusTag'
import type { OwnSession } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { deviceIcon, deviceName, pastDay } from './deviceFacts'
import { ExplainedSection } from './ExplainedSection'
import styles from './DevicesPage.module.css'
import { IconRow, IconRows } from './IconRows'
import { useCloseSessions, type ClosedSessions } from './useOwnSessions'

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
  const text = closed === null ? '' : texts.text(deviceName(closed, texts))
  return { title: texts.question, text, keep: texts.keep }
}

type DeviceProps = {
  readonly session: OwnSession
  readonly now: Date
  readonly onDisconnect: () => void
}

function Device({ session, now, onDisconnect }: DeviceProps) {
  const { devices } = usePageTexts()
  const { openedAt, lastUsedOn, isCurrent } = session
  const name = deviceName(session, devices)
  return (
    <IconRow
      icon={deviceIcon(session)}
      name={name}
      action={
        !isCurrent && (
          <IconButton
            icon={LogOut}
            ariaLabel={devices.disconnectOne(name)}
            variant="danger"
            onClick={onDisconnect}
          />
        )
      }
    >
      {isCurrent && (
        <span>
          <StatusTag tone="good">{devices.current}</StatusTag>
        </span>
      )}
      {!isCurrent && lastUsedOn !== null && (
        <span>{devices.lastVisit(pastDay(lastUsedOn, now), now)}</span>
      )}
      <span>{devices.signedInOn(new Date(openedAt))}</span>
    </IconRow>
  )
}

type DeviceRowsProps = {
  readonly sessions: readonly OwnSession[]
  readonly now: Date
  readonly onDisconnect: (closed: ClosedSessions) => void
}

function DeviceRows({ sessions, now, onDisconnect }: DeviceRowsProps) {
  const { devices } = usePageTexts()
  return (
    <IconRows
      ariaLabel={devices.title}
      button={
        othersAmong(sessions).length > 1 && (
          <Button variant="secondary" fullWidth onClick={() => onDisconnect('others')}>
            {devices.disconnectOthers}
          </Button>
        )
      }
    >
      {sessions.map((session) => (
        <Device
          key={session.id}
          session={session}
          now={now}
          onDisconnect={() => onDisconnect(session)}
        />
      ))}
    </IconRows>
  )
}

type DevicesSectionProps = {
  readonly sessions: readonly OwnSession[]
  readonly now: Date
}

export function DevicesSection({ sessions, now }: DevicesSectionProps) {
  const { common } = useTexts()
  const { devices } = usePageTexts()
  const closing = useCloseSessions()
  const [asked, setAsked] = useState<ClosedSessions | null>(null)
  const question = questionAbout(asked, sessions, devices)

  const keep = () => {
    if (closing.isPending) return
    setAsked(null)
    closing.reset()
  }

  return (
    <ExplainedSection title={devices.title} info={devices.info}>
      <DeviceRows sessions={sessions} now={now} onDisconnect={setAsked} />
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
    </ExplainedSection>
  )
}
