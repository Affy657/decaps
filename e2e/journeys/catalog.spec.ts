import { expect } from '@playwright/test'
import { showToCamera } from '../camera'
import { test } from './journey'
import { ADMIN_STATE, addBeer, newBarcode, newName, signUp } from './member'

test('a member adds a beer that the catalog does not know, and the next scan finds it', async ({
  page,
}) => {
  const barcode = newBarcode()
  const beer = newName('Bobard ')
  await showToCamera(page, barcode)
  await signUp(page, 'Ajout')
  await page.goto('/app/scan')
  await page.getByRole('button', { name: 'Lancer la caméra' }).click()
  const shutter = page.getByRole('button', { name: 'Prendre la photo' })
  await expect(shutter).not.toHaveAttribute('aria-busy', 'true')
  await shutter.click()
  await page.getByLabel('Nom de la bière').fill(beer)
  await page.getByRole('button', { name: 'Format Choisir' }).click()
  await page.getByRole('button', { name: 'Bouteilles' }).click()
  await page.getByRole('radio', { name: '66 cl Bouteille' }).check()
  await page.getByRole('button', { name: 'Valider ce format' }).click()
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await page.getByRole('button', { name: 'J’ai vérifié, j’envoie' }).click()
  await expect(page.getByRole('heading', { name: 'Du jamais vu' })).toBeVisible()

  await page.goto('/app/scan')
  await expect(page.getByRole('heading', { name: 'Tu l’as déjà' })).toBeVisible()
  await expect(page.getByText(beer)).toBeVisible()
})

test('the admin approves an added beer, and handles a reported profile', async ({
  page,
  browser,
}) => {
  const beer = newName('Canular ')
  const variant = newName('Cerise')
  const author = await signUp(page, 'Auteur')
  await addBeer(page.request, beer)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto(`/app/members/${author}`)
  await admin.getByRole('button', { name: `Signaler ${author}` }).click()
  await admin.getByRole('button', { name: 'Envoyer le signalement' }).click()
  await expect(admin.getByRole('dialog', { name: 'Signalement envoyé' })).toBeVisible()

  const reportedProfile = admin.getByRole('link', { name: new RegExp(`^${author}`) })
  await admin.goto('/app/settings')
  await admin.getByRole('link', { name: /^À faire/ }).click()
  await expect(admin.getByRole('heading', { name: 'À faire', level: 1 })).toBeVisible()

  await admin.goto('/app/admin/queues/newBeers')
  await admin.getByRole('link', { name: new RegExp(`^${beer}`) }).click()
  await admin.getByLabel('Marque').fill('Canular')
  await admin.getByLabel('Variante').fill(variant)
  await admin.getByRole('radio', { name: 'Rouge' }).check()
  await admin.getByRole('button', { name: 'Valider la fiche' }).click()
  await expect(admin.getByRole('heading', { name: 'Nouvelles fiches', level: 1 })).toBeVisible()
  await expect(
    admin.getByRole('link', { name: new RegExp(`^(${beer}|Canular ${variant})`) }),
  ).toBeHidden()

  await admin.goto('/app/admin/queues/reports')
  await reportedProfile.click()
  await admin.getByRole('button', { name: 'Retirer ce contenu' }).click()
  await admin.getByRole('dialog').getByRole('button', { name: 'Retirer ce contenu' }).click()
  await expect(admin.getByRole('heading', { name: 'Profils signalés', level: 1 })).toBeVisible()
  await expect(reportedProfile).toBeHidden()

  await page.goto('/app/collection')
  await expect(page.getByRole('link', { name: new RegExp(`^Canular ${variant}`) })).toBeVisible()
  await page.goto('/app/profile')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByText(author)).toBeHidden()
  await office.close()
})

test('the admin says who brews a beer, and the member reads it', async ({ page, browser }) => {
  const beer = newName('Canular ')
  const brewery = newName('Brasserie ')
  await signUp(page, 'Curieux')
  await addBeer(page.request, beer)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto('/app/admin/breweries')
  await admin.getByRole('link', { name: 'Ajouter une brasserie' }).click()
  await admin.getByLabel('Nom').fill(brewery)
  await admin.getByLabel('Pays').selectOption({ label: 'Belgique' })
  await admin.getByRole('button', { name: 'Enregistrer la brasserie' }).click()
  await expect(admin.getByRole('link', { name: new RegExp(`^${brewery}`) })).toBeVisible()

  await admin.goto('/app/admin/beers')
  await admin.getByRole('searchbox').fill(beer)
  await admin.getByRole('link', { name: new RegExp(`^${beer}`) }).click()
  await admin.getByLabel('Brasserie').selectOption({ label: brewery })
  await admin.getByLabel('Histoire en français').fill('Une bière pour rire.')
  await admin.getByLabel('Histoire en anglais').fill('A beer for fun.')
  await admin.getByRole('button', { name: 'Enregistrer les infos' }).click()
  await expect(admin.getByText('C’est enregistré.')).toBeVisible()
  await office.close()

  await page.goto('/app/collection')
  await page.getByRole('link', { name: new RegExp(`^${beer}`) }).click()
  await expect(page.getByText('Une bière pour rire.')).toBeVisible()
  await expect(page.getByRole('link', { name: brewery })).toBeVisible()
})
