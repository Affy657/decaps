import { expect, type Page } from '@playwright/test'
import { keepOnPhone, openWithNothingNew } from './account'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10) Chrome/150.0.0.0 Mobile Safari/537.36'

async function openOfferOn(userAgent: string, page: Page, address: string) {
  await page.addInitScript((browser) => {
    Object.defineProperty(navigator, 'userAgent', { get: () => browser })
  }, userAgent)
  await keepOnPhone(page, 'installation-offer', 'due')
  await openWithNothingNew(page, address)
  await expect(page.getByRole('dialog', { name: 'Garde Décaps’ sous la main' })).toBeVisible()
}

async function openOnAndroid(page: Page, address: string) {
  await openOfferOn(ANDROID, page, address)
  await page.evaluate(() => {
    const offer = new Event('beforeinstallprompt', { cancelable: true })
    window.dispatchEvent(Object.assign(offer, { prompt: () => Promise.resolve() }))
  })
  await expect(page.getByRole('button', { name: 'Installer' })).toBeVisible()
}

const openOnIphone = (page: Page, address: string) => openOfferOn(IPHONE, page, address)

async function openSteps(page: Page, address: string) {
  await openOnIphone(page, address)
  await page.getByRole('button', { name: 'Voir comment faire' }).click()
  await expect(page.getByRole('dialog', { name: 'Installer Décaps’' })).toBeVisible()
}

export const INSTALLATION_SCREENS = [
  { address: '/app/collection', name: 'the installation offered on Android', open: openOnAndroid },
  { address: '/app/collection', name: 'the installation offered on an iPhone', open: openOnIphone },
  {
    address: '/app/collection',
    name: 'the steps of the installation on an iPhone',
    open: openSteps,
  },
]
