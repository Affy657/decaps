import { test } from '@playwright/test'
import { forgetVisits } from './journey'
import { ADMIN_EMAIL, ADMIN_STATE, createProfile, newName, openSession } from './member'

test('the admin signs in', async ({ request }) => {
  forgetVisits()
  const profileNeeded = await openSession(request, ADMIN_EMAIL)
  if (profileNeeded) await createProfile(request, newName('Admin'))
  await request.storageState({ path: ADMIN_STATE })
})
