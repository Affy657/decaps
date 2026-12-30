import { expect } from '@playwright/test'
import { test } from './journey'
import { newName, readSignInCode } from './member'

test('an invited person creates a profile with an email code, then erases the account', async ({
  page,
}) => {
  const username = newName('Zoe')
  const email = `${username.toLowerCase()}@example.com`
  await page.goto('/?invitation=development-invitation')
  await page.getByRole('link', { name: 'Recevoir un code par email' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Recevoir le code' }).click()
  await expect(page.getByRole('heading', { name: 'Vérifie tes emails' })).toBeVisible()
  await page.getByLabel('Code à 6 chiffres').fill(await readSignInCode(email))
  await page.getByLabel('Pseudo').fill(username)
  await page.getByText('J’ai 18 ans ou plus').click()
  await page.getByRole('radio', { name: 'Verte' }).check()
  await page.getByRole('button', { name: 'Créer mon profil' }).click()
  for (const title of ['Scanne tes bières', 'Remplis tes albums', 'Suis tes amis']) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
    await page.getByRole('button', { name: 'Suivant' }).click()
  }
  await expect(page.getByText('+10 XP')).toBeVisible()
  await page.getByRole('button', { name: 'C’est parti' }).click()
  await expect(page).toHaveURL('/app/collection')

  await page.goto('/app/settings')
  await expect(
    page.getByRole('link', { name: new RegExp(`^Modifier mon profil.*${username}`) }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Connexion et appareils' }).click()
  const devices = page.getByRole('list', { name: 'Appareils connectés' })
  await expect(devices.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByText('Cet appareil', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await page.getByRole('button', { name: 'Supprimer mon compte' }).click()
  const question = page.getByRole('dialog', { name: 'Supprimer ton compte ?' })
  await question.getByRole('button', { name: 'Supprimer mon compte' }).click()
  await expect(page.getByRole('link', { name: 'Recevoir un code par email' })).toBeVisible()
  await page.goto(`/${username}`)
  await expect(page.getByRole('heading', { name: 'Ce membre n’existe pas' })).toBeVisible()
})
