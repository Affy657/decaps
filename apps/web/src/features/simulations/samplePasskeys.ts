import { SIMULATED_PASSKEY } from '@/features/account/knownPasskey'
import type { Passkey } from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'

type Origin = Pick<Passkey, 'manager' | 'system' | 'browser'>

const ORIGINS: readonly Origin[] = [
  { manager: 'iCloudKeychain', system: 'iphone', browser: 'safari' },
  { manager: 'googlePasswordManager', system: 'android', browser: 'chrome' },
  { manager: 'windowsHello', system: 'windows', browser: 'firefox' },
  { manager: 'microsoftPasswordManager', system: 'windows', browser: 'edge' },
  { manager: null, system: 'android', browser: 'samsungInternet' },
  { manager: 'bitwarden', system: 'linux', browser: 'firefox' },
  { manager: 'onePassword', system: 'mac', browser: 'safari' },
  { manager: 'dashlane', system: 'mac', browser: 'chrome' },
  { manager: 'protonPass', system: 'ipad', browser: 'safari' },
  { manager: null, system: null, browser: null },
]

const DAYS_BETWEEN_PASSKEYS = 21
const DAYS_BETWEEN_USES = 4
const USED_PASSKEYS = 7

const passkeyOf = (origin: Origin, place: number): Passkey => ({
  ...origin,
  id: `simulated-passkey-${place}`,
  credential: place === 0 ? SIMULATED_PASSKEY : `${SIMULATED_PASSKEY}-${place}`,
  createdAt: daysFromNow(-place * DAYS_BETWEEN_PASSKEYS),
  lastUsedOn:
    place < USED_PASSKEYS
      ? daysFromNow(-place * DAYS_BETWEEN_USES).slice(0, 'YYYY-MM-DD'.length)
      : null,
})

export const TEN_PASSKEYS = ORIGINS.map((origin, place) => passkeyOf(origin, place))
export const TWO_PASSKEYS = TEN_PASSKEYS.slice(0, 2)
