import { expect } from '@playwright/test'
import { test } from './journey'
import {
  ADMIN_STATE,
  addBeer,
  newName,
  openChange,
  press,
  reportPhoto,
  sendChange,
  showPhoto,
  signUp,
} from './member'

test('the admin gives strikes, for a removed photo, a fake beer and a refused change, and the member learns why', async ({
  page,
  browser,
}) => {
  const beer = newName('Bidon ')
  const author = await signUp(page, 'Blame')
  await addBeer(page.request, beer)
  await showPhoto(page)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await reportPhoto(admin.request, author)
  expect((await page.request.delete('/api/me/photo')).ok()).toBe(true)
  await admin.goto('/app/admin/queues/reports')
  const photo = admin.waitForResponse(/\/admin\/reports\/[^/]+\/photo$/)
  await admin.getByRole('link', { name: new RegExp(`^${author}`) }).click()
  await expect(admin.getByText('N’est plus affiché')).toBeVisible()
  expect((await photo).ok()).toBe(true)
  await expect(admin.locator('image[href*="/admin/reports/"]')).toBeVisible()
  await admin.getByRole('button', { name: 'Accepter le signalement' }).click()
  const approval = admin.getByRole('dialog', { name: 'Accepter le signalement ?' })
  await approval.getByLabel('Blâme').selectOption('Photo hors sujet')
  await approval.getByRole('button', { name: 'Accepter le signalement' }).click()
  await expect(admin.getByRole('heading', { name: 'Profils signalés', level: 1 })).toBeVisible()

  await admin.goto('/app/admin/queues/newBeers')
  await admin.getByRole('link', { name: new RegExp(`^${beer}`) }).click()
  await admin.getByRole('button', { name: 'Supprimer la fiche' }).click()
  const refusal = admin.getByRole('dialog', { name: 'Supprimer cette fiche ?' })
  await refusal.getByLabel('Blâme').selectOption('Fausse bière')
  await refusal.getByRole('button', { name: 'Supprimer la fiche' }).click()
  await expect(admin.getByRole('heading', { name: 'Nouvelles fiches', level: 1 })).toBeVisible()

  await page.goto('/app/collection')
  const first = page.getByRole('dialog', { name: 'Tu as reçu un blâme' })
  await expect(first.getByText(/^Photo hors sujet/)).toBeVisible()
  await first.getByRole('button', { name: 'J’ai compris' }).click()
  const second = page.getByRole('dialog', { name: 'Tu as reçu un 2e blâme' })
  await expect(
    second.getByText(/^Tu ne peux plus ajouter de bières au catalogue jusqu’au/),
  ).toBeVisible()
  await second.getByRole('button', { name: 'Écrire à l’admin' }).click()
  await expect(page.getByLabel('Ton message')).toBeVisible()

  await admin.goto(`/app/admin/members/${author}`)
  await expect(admin.getByText(/^Ses ajouts sont bloqués jusqu’au/)).toBeVisible()
  const latest = admin.getByRole('listitem').filter({ hasText: `Fausse bière : ${beer}` })
  await latest.getByRole('button', { name: 'Retirer' }).click()
  await latest.getByRole('dialog').getByRole('button', { name: 'Retirer' }).click()
  await expect(latest).toBeHidden()
  await expect(admin.getByText(/^Ses ajouts sont bloqués/)).toBeHidden()

  const shown = newName('Sornette ')
  await addBeer(page.request, shown)
  await openChange(page, shown)
  await press(page, 'Nom')
  await page.getByLabel('Le bon nom').fill(newName('Bidon '))
  await sendChange(page)
  await admin.goto('/app/admin/queues/changes')
  await admin.getByRole('link', { name: new RegExp(`^${shown}`) }).click()
  await admin.getByRole('button', { name: 'Refuser le changement' }).click()
  const change = admin.getByRole('dialog', { name: 'Refuser ce changement ?' })
  await change.getByLabel('Blâme').selectOption('Contenu offensant')
  await change.getByRole('button', { name: 'Refuser le changement' }).click()
  await expect(admin.getByRole('heading', { name: 'Changements proposés', level: 1 })).toBeVisible()
  await page.goto('/app/collection')
  await expect(second.getByText(`Contenu offensant : ${shown}`)).toBeVisible()
  await office.close()
})

test('the admin suspends an account at once, reads the member and gives it back', async ({
  page,
  browser,
}) => {
  const author = await signUp(page, 'Grave')
  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto(`/app/admin/members/${author}`)
  await admin.getByRole('button', { name: 'Donner un blâme' }).click()
  const sheet = admin.getByRole('dialog', { name: `Donner un blâme à ${author} ?` })
  await sheet.getByLabel('Blâme').selectOption('Contenu offensant')
  await sheet.getByRole('switch', { name: 'Suspendre tout de suite' }).check()
  await expect(
    sheet.getByText('Son compte sera suspendu, puis supprimé au bout de 30 jours.'),
  ).toBeVisible()
  await sheet.getByRole('button', { name: 'Donner un blâme' }).click()
  await expect(admin.getByText(/^Son compte est suspendu\. Il sera supprimé le/)).toBeVisible()

  await page.goto('/app/friends')
  const suspended = page.getByRole('heading', { name: 'Ton compte est suspendu' })
  await expect(suspended).toBeVisible()
  await expect(page.getByText('Contenu offensant')).toBeVisible()
  await page.getByRole('link', { name: 'Écrire à l’admin' }).click()
  await page.getByLabel('Ton message').fill(`Pardon, dit ${author}`)
  await page.getByRole('button', { name: 'Envoyer', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Merci !' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(suspended).toBeVisible()

  await admin.goto('/app/admin/queues/feedback')
  await expect(admin.getByText(`Pardon, dit ${author}`)).toBeVisible()
  await admin.goto('/app/admin/reviews')
  const accounts = admin.getByRole('list', { name: 'Comptes suspendus' })
  await accounts.getByRole('link', { name: author }).click()
  await admin.getByRole('button', { name: 'Retirer' }).click()
  const removal = admin.getByRole('dialog', { name: 'Retirer ce blâme ?' })
  await removal.getByRole('button', { name: 'Retirer' }).click()
  await expect(admin.getByText('Aucun blâme.')).toBeVisible()
  await page.goto('/app/friends')
  await expect(page.getByRole('heading', { name: 'Amis', level: 1 })).toBeVisible()
  await office.close()
})
