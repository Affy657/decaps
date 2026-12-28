import type { OwnSession } from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'

type Device = Pick<OwnSession, 'system' | 'browser'>

const THIS_PHONE: Device = { system: 'iphone', browser: 'safari' }

const OTHER_DEVICES: readonly Device[] = [
  { system: 'macOrIpad', browser: 'safari' },
  { system: 'android', browser: 'samsungInternet' },
  { system: 'windows', browser: 'firefox' },
  { system: 'ipad', browser: null },
  { system: 'android', browser: 'chrome' },
  { system: 'chromeOs', browser: 'chrome' },
  { system: 'mac', browser: 'edge' },
  { system: 'linux', browser: 'opera' },
  { system: null, browser: null },
]

const DAYS_BETWEEN_DEVICES = 9
const DAYS_BETWEEN_VISITS = 3

const dayOf = (moment: string) => moment.slice(0, 'YYYY-MM-DD'.length)

const sessionOf = ({ system, browser }: Device, place: number): OwnSession => ({
  id: `simulated-session-${place}`,
  system,
  browser,
  openedAt: daysFromNow(-place * DAYS_BETWEEN_DEVICES),
  lastUsedOn: system === null ? null : dayOf(daysFromNow(-place * DAYS_BETWEEN_VISITS)),
  isCurrent: place === 0,
})

export const TEN_SESSIONS = [THIS_PHONE, ...OTHER_DEVICES].map((device, place) =>
  sessionOf(device, place),
)
export const ONLY_SESSION = TEN_SESSIONS.slice(0, 1)
export const TWO_SESSIONS = TEN_SESSIONS.slice(0, 2)
export const THREE_SESSIONS = TEN_SESSIONS.slice(0, 3)
