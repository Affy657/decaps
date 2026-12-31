import { expect } from '@playwright/test'
import { showToCamera } from '../camera'
import { test, uncapWhatIsNew } from './journey'
import {
  ADMIN_STATE,
  MEMBER_STATE,
  addBeer,
  newBarcode,
  newName,
  photographUnknownCode,
  press,
  readCollection,
  recordScan,
  signUp,
} from './member'

test('a member adds a beer that the catalog does not know, and the next scan finds it', async ({
  page,
}) => {
  const barcode = newBarcode()
  const beer = newName('Bobard ')
  await showToCamera(page, barcode)
  await signUp(page, 'Ajout')
  await photographUnknownCode(page)
  await press(page, 'Prendre la photo')
  await expect(page.getByRole('img', { name: 'Ta photo du dos' })).toBeVisible()
  await page.getByLabel('Nom de la bière').fill(beer)
  await page.getByLabel('Version').fill('Ambrée')
  await page.getByLabel('Degré').fill('5,5')
  await page.getByLabel('Brasserie ou pays').fill('Lille')
  await page.getByRole('radio', { name: 'Bouteille' }).check()
  await page.getByRole('radio', { name: '66 cl' }).check()
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await page.getByRole('button', { name: 'J’ai vérifié, j’envoie' }).click()
  await expect(page.getByRole('heading', { name: 'Du jamais vu' })).toBeVisible()

  await page.goto('/app/scan')
  await expect(page.getByRole('heading', { name: 'Tu l’as déjà' })).toBeVisible()
  await expect(page.getByText(`${beer} Ambrée`)).toBeVisible()
  await expect(page.getByText(/5,5/)).toBeVisible()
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
  await admin.getByRole('button', { name: 'Plus d’actions' }).click()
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
  await admin.getByLabel('Version').fill(variant)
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

test('the admin merges a new beer with the one that the queue points out', async ({ browser }) => {
  const name = newName('Sosie')
  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto('/app/admin/beers/new')
  await admin.getByLabel('Marque').fill('Canular')
  await admin.getByLabel('Version').fill(name)
  await admin.getByRole('radio', { name: 'Blonde' }).check()
  await press(admin, 'Créer la fiche')
  await expect(admin.getByRole('heading', { name: `Canular ${name}` })).toBeVisible()
  const home = await browser.newContext({ storageState: MEMBER_STATE })
  const member = await home.newPage()
  await uncapWhatIsNew(member)
  await addBeer(member.request, name)

  await admin.goto('/app/admin/queues/newBeers')
  const added = admin.getByRole('link', { name: new RegExp(`^${name}`) })
  await expect(added.getByText('Doublon possible')).toBeVisible()
  await added.click()
  await admin.getByRole('link', { name: `Fusionner avec Canular ${name}` }).click()
  await press(admin, 'Fusionner les fiches')
  await expect(admin.getByRole('heading', { name: 'Nouvelles fiches', level: 1 })).toBeVisible()
  await expect(added).toBeHidden()
  await office.close()

  await member.goto('/app/collection')
  await expect(member.getByRole('link', { name: new RegExp(`^Canular ${name}`) })).toBeVisible()
  await home.close()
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

  await admin.goto(`/app/admin/beers?search=${encodeURIComponent(beer)}`)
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

test('the admin creates a beer, splits it, then replaces a misread code, and the collection follows', async ({
  browser,
}) => {
  const misread = newBarcode()
  const right = newBarcode()
  const mixed = newName('Mélange')
  const split = newName('Sosie')
  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  const describe = async (variant: string) => {
    await admin.getByLabel('Version').fill(variant)
    await admin.getByRole('radio', { name: 'Blonde' }).check()
  }

  await admin.goto('/app/admin/beers')
  await admin.getByRole('link', { name: 'Ajouter une bière' }).click()
  await admin.getByLabel('Marque').fill('Canular')
  await describe(mixed)
  await admin.getByLabel('Code-barres').fill(misread)
  await admin.getByLabel('Format').selectOption({ label: 'Canette 50 cl' })
  await press(admin, 'Créer la fiche')
  await expect(admin.getByRole('heading', { name: `Canular ${mixed}` })).toBeVisible()
  await recordScan(admin.request, misread)

  await admin.getByRole('link', { name: 'Déplacer le code' }).click()
  await admin.getByRole('link', { name: 'Créer une nouvelle fiche' }).click()
  await expect(admin.getByLabel('Marque')).toHaveValue('Canular')
  await describe(split)
  await press(admin, 'Créer la fiche')
  await expect(admin.getByRole('heading', { name: `Canular ${split}` })).toBeVisible()

  await press(admin, 'Remplacer le code')
  const sheet = admin.getByRole('dialog')
  await sheet.getByLabel('Le bon code').fill(right)
  await sheet.getByRole('button', { name: 'Remplacer le code' }).click()
  await expect(sheet).toBeHidden()

  const collection = JSON.stringify(await readCollection(admin.request))
  expect(collection).toContain(`Canular ${split}`)
  expect(collection).not.toContain(`Canular ${mixed}`)
  await admin.goto(`/app/admin/beers?search=${split}`)
  await admin.getByRole('link', { name: new RegExp(`^Canular ${split}`) }).click()
  await expect(
    admin.getByRole('listitem', { name: new RegExp(`^Code .+ ${right.slice(-6)}$`) }),
  ).toBeVisible()
  await office.close()
})
