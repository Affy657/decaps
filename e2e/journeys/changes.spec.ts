import { expect } from '@playwright/test'
import { takeBetterPhoto } from '../beerPhoto'
import { showToCamera } from '../camera'
import { test } from './journey'
import {
  ADMIN_STATE,
  MEMBER_STATE,
  addBeer,
  newBarcode,
  newName,
  openChange,
  press,
  sendChange,
} from './member'

test.use({ storageState: MEMBER_STATE })

test('the changes of a member reach the admin as one, who accepts a part of them', async ({
  page,
  browser,
}) => {
  const beer = newName('Sornette ')
  const right = newName('Sornette Ambrée ')
  await addBeer(page.request, beer)
  await openChange(page, beer)
  await press(page, 'Nom')
  await press(page, 'Couleur')
  await page.getByLabel('Le bon nom').fill(right)
  await press(page, 'Ambrée')
  await sendChange(page)
  await openChange(page, beer)
  await press(page, 'Degré')
  await page.getByLabel('Le bon degré').fill('6,5')
  await sendChange(page)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  const waiting = admin
    .getByRole('list', { name: 'Changements proposés' })
    .getByRole('link', { name: new RegExp(`^${beer}`) })
  await admin.goto('/app/admin/queues/changes')
  await expect(waiting).toContainText('3 changements')
  await waiting.click()
  await admin
    .getByRole('group', { name: 'Couleur' })
    .getByRole('button', { name: 'Refuser' })
    .click()
  await press(admin, 'Accepter 2 sur 3')
  await expect(admin.getByRole('heading', { name: 'Changements proposés', level: 1 })).toBeVisible()
  await expect(waiting).toBeHidden()
  await office.close()

  await page.goto('/app/collection')
  await page.getByRole('link', { name: new RegExp(`^${right}`) }).click()
  await expect(page.getByText('6,5 %', { exact: true })).toBeVisible()
  await expect(page.getByText('Ambrée', { exact: true })).toBeHidden()
})

test('a better photo of a member reaches the admin', async ({ page, browser }) => {
  const beer = newName('Pipeau ')
  await showToCamera(page, newBarcode())
  await addBeer(page.request, beer)
  await openChange(page, beer)
  await takeBetterPhoto(page)
  await sendChange(page)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto('/app/admin/queues/photos')
  await admin
    .getByRole('list', { name: 'Photos envoyées' })
    .getByRole('link', { name: new RegExp(`^${beer}`) })
    .click()
  await expect(admin.getByRole('heading', { name: 'Vérifier la photo' })).toBeVisible()
  await office.close()
})
