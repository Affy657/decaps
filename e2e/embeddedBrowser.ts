import { expect, type Page } from '@playwright/test'
import { openAsVisitor } from './account'

const INSTAGRAM_ON_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148 Instagram 390.0'
const MESSENGER_ON_ANDROID =
  'Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) Mobile [FB_IAB/Orca-Android;FBAV/500.0]'

const openInside = (userAgent: string) => async (page: Page, address: string) => {
  await page.addInitScript((browser) => {
    Object.defineProperty(navigator, 'userAgent', { get: () => browser })
  }, userAgent)
  await openAsVisitor(page, address)
  await expect(page.getByRole('heading', { name: 'Par ici la sortie !' })).toBeVisible()
}

const keepThePage = (page: Page) =>
  page.evaluate(() =>
    document.addEventListener('click', (event) => event.preventDefault(), { capture: true }),
  )

async function openRetained(page: Page, address: string) {
  await openInside(INSTAGRAM_ON_IPHONE)(page, address)
  await keepThePage(page)
  await page.getByRole('link', { name: 'Ouvrir dans Safari' }).click()
  await expect(page.getByRole('dialog', { name: 'Instagram te retient' })).toBeVisible()
}

export const EMBEDDED_SCREENS = [
  {
    address: '/Lucas?invitation=secret',
    name: 'an invitation opened inside Instagram',
    open: openInside(INSTAGRAM_ON_IPHONE),
  },
  {
    address: '/',
    name: 'the home opened inside Messenger',
    open: openInside(MESSENGER_ON_ANDROID),
  },
  {
    address: '/Lucas?invitation=secret',
    name: 'Instagram that keeps the page',
    open: openRetained,
  },
]
