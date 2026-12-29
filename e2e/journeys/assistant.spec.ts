import { createHash, randomBytes } from 'node:crypto'
import { expect, type APIRequestContext, type APIResponse, type Page } from '@playwright/test'
import { test } from './journey'
import { ADMIN_STATE, newName } from './member'

const CLIENT = 'https://claude.ai/oauth/mcp-oauth-client-metadata'
const RETURN_ADDRESS = 'https://claude.ai/api/mcp/auth_callback'
const SOURCE = 'https://brasserie.example/histoire'

async function approveClaude(page: Page, challenge: string): Promise<string> {
  await page.route(`${RETURN_ADDRESS}**`, (route) => route.fulfill({ body: 'Claude' }))
  const request = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT,
    redirect_uri: RETURN_ADDRESS,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: 'journey',
  })
  await page.goto(`/app/admin/assistant/authorization?${request.toString()}`)
  await page.getByRole('button', { name: 'Donner l’accès pour 30 jours' }).click()
  await page.waitForURL(`${RETURN_ADDRESS}**`)
  const returned = new URL(page.url()).searchParams
  expect(returned.get('state')).toBe('journey')
  return returned.get('code') ?? ''
}

async function askForToken(request: APIRequestContext, code: string, verifier: string) {
  const answer = await request.post('/api/assistant/tokens', {
    form: {
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      client_id: CLIENT,
      redirect_uri: RETURN_ADDRESS,
    },
  })
  expect(answer.status()).toBe(200)
  const { access_token: token } = await answer.json()
  return String(token)
}

const callToolWith = (request: APIRequestContext, token: string) => (name: string, facts: object) =>
  request.post('/api/mcp', {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json, text/event-stream',
    },
    data: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: facts } },
  })

const readBeerId = async (answer: APIResponse) =>
  /[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/.exec(await answer.text())?.[0] ?? ''

test('the admin lets Claude in, takes back what it wrote, then closes its access', async ({
  browser,
  playwright,
  baseURL,
}, { project }) => {
  test.skip(project.name === 'iphone', 'Claude has one access, which two phones would fight over')
  const verifier = randomBytes(32).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  const office = await browser.newContext({ storageState: ADMIN_STATE })
  const admin = await office.newPage()
  const claude = await playwright.request.newContext({ baseURL })
  const code = await approveClaude(admin, challenge)
  const callTool = callToolWith(claude, await askForToken(claude, code, verifier))

  const brewery = newName('Chimere ')
  const addedBrewery = await callTool('add_brewery', {
    name: brewery,
    country: 'fr',
    source: SOURCE,
  })
  expect(addedBrewery.status()).toBe(200)
  const beer = newName('Bobard ')
  const addedBeer = await callTool('add_beer', {
    name: beer,
    brand: 'Bobard',
    variant: 'Ambrée',
    color: 'amber',
    source: SOURCE,
  })
  expect(await addedBeer.text()).toContain('beerId')
  const toCheck = await callTool('list_additions_to_check', {})
  expect(await toCheck.text()).not.toContain('"isError":true')

  const duplicate = newName('Bobard ')
  const addedDuplicate = await callTool('add_beer', { name: duplicate, source: SOURCE })
  const merged = await callTool('merge_beers', {
    kept: { id: await readBeerId(addedBeer), name: beer },
    duplicate: { id: await readBeerId(addedDuplicate), name: duplicate },
  })
  expect(await merged.text()).toContain('Done.')

  await admin.goto('/app/admin/assistant')
  await expect(admin.getByText(/^Connecté jusqu’au/)).toBeVisible()
  await expect(admin.getByText(`Fusionnée avec ${duplicate}`)).toBeVisible()
  const written = admin.getByRole('list', { name: 'Ce que Claude a écrit' })
  for (const added of [brewery, beer]) {
    const rows = written.getByRole('listitem').filter({ hasText: added })
    const row = rows.filter({ hasText: `Nom : ${added}` })
    await expect(
      row.getByRole('link', { name: 'Voir la source : brasserie.example' }),
    ).toBeVisible()
    await row.getByRole('button', { name: 'Retirer' }).click()
    await row.getByRole('dialog').getByRole('button', { name: 'Retirer' }).click()
    await expect(rows).toHaveCount(0)
  }

  await admin.getByRole('button', { name: 'Déconnecter Claude' }).click()
  await admin.getByRole('dialog').getByRole('button', { name: 'Déconnecter Claude' }).click()
  await expect(admin.getByText('Claude n’est pas connecté')).toBeVisible()
  expect((await callTool('list_missing_data', {})).status()).toBe(401)
  await claude.dispose()
  await office.close()
})
