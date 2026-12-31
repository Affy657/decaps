import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  acceptInstallationOffer,
  closeInstallationOffer,
  expectInstallationOffer,
  isInstallationOfferDue,
} from './installationOffer'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10) Chrome/150.0.0.0 Mobile Safari/537.36'
const INSTAGRAM = `${IPHONE} Instagram 390.0`
const COMPUTER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/150.0.0.0 Safari/537.36'
const NOW = new Date('2027-01-01T20:00:00Z')
const DAY_MS = 86_400_000

const openedWith = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
const daysLater = (days: number) => vi.setSystemTime(NOW.getTime() + days * DAY_MS)

describe('the offer to install the app', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
    openedWith(ANDROID)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it.each([
    ['an Android phone', ANDROID, true],
    ['an iPhone', IPHONE, true],
    ['Instagram, where nothing installs', INSTAGRAM, false],
    ['a computer', COMPUTER, false],
  ])('waits for a sign-in on %s', (_, userAgent, isDue) => {
    openedWith(userAgent)
    expect(isInstallationOfferDue()).toBe(false)
    expectInstallationOffer()
    expect(isInstallationOfferDue()).toBe(isDue)
  })

  it('comes back once, a week after it was closed', () => {
    expectInstallationOffer()
    closeInstallationOffer()
    expect(isInstallationOfferDue()).toBe(false)
    daysLater(6.9)
    expect(isInstallationOfferDue()).toBe(false)
    daysLater(7)
    expect(isInstallationOfferDue()).toBe(true)
    closeInstallationOffer()
    daysLater(400)
    expect(isInstallationOfferDue()).toBe(false)
  })

  it('does not start again at the next sign-in', () => {
    expectInstallationOffer()
    closeInstallationOffer()
    expectInstallationOffer()
    expect(isInstallationOfferDue()).toBe(false)
  })

  it('never comes back once accepted', () => {
    expectInstallationOffer()
    acceptInstallationOffer()
    daysLater(400)
    expectInstallationOffer()
    expect(isInstallationOfferDue()).toBe(false)
  })

  it('has nothing to say in the installed app', () => {
    expectInstallationOffer()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(isInstallationOfferDue()).toBe(false)
  })
})
