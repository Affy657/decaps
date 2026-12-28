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

test('the admin signs in', async ({ request }) => {
  forgetVisits()
  const profileNeeded = await openSession(request, ADMIN_EMAIL)
  if (profileNeeded) await createProfile(request, newName('Admin'))
  await request.storageState({ path: ADMIN_STATE })
})

test('a member signs up and scans a beer', async ({ page }) => {
  await signUp(page, 'Membre')
  await recordScan(page.request, BARCODE)
  await page.request.storageState({ path: MEMBER_STATE })
})
