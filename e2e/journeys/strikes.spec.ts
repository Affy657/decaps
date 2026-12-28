import { expect } from '@playwright/test'
import { test } from './journey'
import { ADMIN_STATE, addBeer, newName, reportPhoto, showPhoto, signUp } from './member'

test('the admin refuses two fake beers with a strike, and the member learns why', async ({
  page,
  browser,
}) => {
  const beers = [newName('Bidon '), newName('Bidon ')]
  const author = await signUp(page, 'Blame')
  for (const beer of beers) await addBeer(page.request, beer)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  for (const beer of beers) {
    await admin.goto('/app/admin/reviews')
    await admin.getByRole('link', { name: new RegExp(`^${beer}`) }).click()
    await admin.getByRole('button', { name: 'Supprimer la fiche' }).click()
    const sheet = admin.getByRole('dialog', { name: 'Supprimer cette fiche ?' })
    await sheet.getByLabel('Blâme').selectOption('Fausse bière')
    await sheet.getByRole('button', { name: 'Supprimer la fiche' }).click()
    await expect(admin.getByRole('heading', { name: 'À vérifier', level: 1 })).toBeVisible()
  }

  await page.goto('/app/collection')
  const first = page.getByRole('dialog', { name: 'Tu as reçu un blâme' })
  await expect(first.getByText(`Fausse bière : ${beers[0]}`)).toBeVisible()
  await first.getByRole('button', { name: 'J’ai compris' }).click()
  const second = page.getByRole('dialog', { name: 'Tu as reçu un 2e blâme' })
  await expect(second.getByText(/sont bloqués jusqu’au/)).toBeVisible()
  await second.getByRole('button', { name: 'Écrire à l’admin' }).click()
  await expect(page.getByLabel('Ton message')).toBeVisible()

  await admin.goto(`/app/admin/members/${author}`)
  await expect(admin.getByText(/^Ses ajouts sont bloqués jusqu’au/)).toBeVisible()
  const latest = admin.getByRole('listitem').filter({ hasText: `Fausse bière : ${beers[1]}` })
  await latest.getByRole('button', { name: 'Retirer' }).click()
  await latest.getByRole('dialog').getByRole('button', { name: 'Retirer' }).click()
  await expect(latest).toBeHidden()
  await expect(admin.getByText(/^Ses ajouts sont bloqués/)).toBeHidden()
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
  await expect(sheet.getByText('Il suspend son compte, supprimé 30 jours après.')).toBeVisible()
  await sheet.getByRole('button', { name: 'Donner un blâme' }).click()
  await expect(admin.getByText(/^Son compte est suspendu, et supprimé le/)).toBeVisible()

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

  await admin.goto('/app/admin/reviews')
  await expect(admin.getByText(`Pardon, dit ${author}`)).toBeVisible()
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

test('the admin still sees a reported photo that the member removed, and answers with a strike', async ({
  page,
  browser,
}) => {
  const author = await signUp(page, 'Efface')
  await showPhoto(page)
  const visit = await browser.newContext()
  const reporter = await visit.newPage()
  await signUp(reporter, 'Temoin')
  await reportPhoto(reporter.request, author)
  expect((await page.request.delete('/api/me/photo')).ok()).toBe(true)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto('/app/admin/reviews')
  const photo = admin.waitForResponse(/\/admin\/reports\/[^/]+\/photo$/)
  await admin.getByRole('link', { name: new RegExp(`^${author}`) }).click()
  await expect(admin.getByText('N’est plus affiché')).toBeVisible()
  expect((await photo).ok()).toBe(true)
  await expect(admin.locator('image[href*="/admin/reports/"]')).toBeVisible()
  await admin.getByRole('button', { name: 'Accepter le signalement' }).click()
  const sheet = admin.getByRole('dialog', { name: 'Accepter le signalement ?' })
  await sheet.getByLabel('Blâme').selectOption('Photo hors sujet')
  await sheet.getByRole('button', { name: 'Accepter le signalement' }).click()
  await expect(admin.getByRole('heading', { name: 'À vérifier', level: 1 })).toBeVisible()
  await page.goto('/app/friends')
  await expect(page.getByRole('dialog', { name: 'Tu as reçu un blâme' })).toBeVisible()
  await visit.close()
  await office.close()
})

test('the admin gives a strike to a member who reports for nothing', async ({ page, browser }) => {
  await signUp(page, 'Abuse')
  const visit = await browser.newContext()
  const target = await visit.newPage()
  const author = await signUp(target, 'Sage')
  await showPhoto(target)
  await reportPhoto(page.request, author)

  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  await admin.goto('/app/admin/reviews')
  await admin.getByRole('link', { name: new RegExp(`^${author}`) }).click()
  await admin.getByRole('button', { name: 'Signalement abusif' }).click()
  const sheet = admin.getByRole('dialog', { name: 'Signalement abusif ?' })
  await sheet.getByRole('button', { name: 'Signalement abusif' }).click()
  await expect(admin.getByRole('heading', { name: 'À vérifier', level: 1 })).toBeVisible()

  await page.goto('/app/friends')
  const strike = page.getByRole('dialog', { name: 'Tu as reçu un blâme' })
  await expect(strike.getByText(/^Signalements abusifs/)).toBeVisible()
  await visit.close()
  await office.close()
})
