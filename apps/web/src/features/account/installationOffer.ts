import { isApplePhone } from '@/shared/applePhone'
import { keep, readKept } from '@/shared/storage'
import { userAgent } from '@/shared/userAgent'
import { isEmbeddedBrowser } from './embeddedBrowser'
import { isInstalled } from './installation'

const OFFER = 'installation-offer'
const DUE = 'due'
const OVER = 'over'
const WEEK_MS = 604_800_000

export const NO_INSTALLATION_OFFER = { [OFFER]: null }

const isPhone = () => isApplePhone() || userAgent().includes('Android')

function isTimeToOffer(kept: string | null): boolean {
  if (kept === null || kept === OVER) return false
  return kept === DUE || Date.now() - Number(kept) >= WEEK_MS
}

export const isInstallationOfferDue = () =>
  isTimeToOffer(readKept(OFFER)) && isPhone() && !isEmbeddedBrowser() && !isInstalled()

export function expectInstallationOffer(): void {
  if (readKept(OFFER) === null) keep(OFFER, DUE)
}

export const closeInstallationOffer = () =>
  keep(OFFER, readKept(OFFER) === DUE ? String(Date.now()) : OVER)

export const acceptInstallationOffer = () => keep(OFFER, OVER)
