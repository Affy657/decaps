import { test } from '@playwright/test'
import { forgetVisits } from './journey'
import {
  ADMIN_EMAIL,
  ADMIN_STATE,
  BARCODE,
  MEMBER_STATE,
  createProfile,
  newName,
  openSession,
  recordScan,
  signUp,
} from './member'
import { forgetAdminKeys, setSecondCheckUp } from './secondCheck'

test('the admin signs in, then sets the second check up', async ({ page }) => {
  const { request } = page
  forgetVisits()
  forgetAdminKeys()
  const profileNeeded = await openSession(request, ADMIN_EMAIL)
  if (profileNeeded) await createProfile(request, newName('Patron'))
  await setSecondCheckUp(page)
  await request.storageState({ path: ADMIN_STATE })
})

test('a member signs up and scans a beer', async ({ page }) => {
  await signUp(page, 'Membre')
  await recordScan(page.request, BARCODE)
  await page.request.storageState({ path: MEMBER_STATE })
})
