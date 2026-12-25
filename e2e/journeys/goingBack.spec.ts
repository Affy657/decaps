import { readFileSync } from 'node:fs'
import { expect, test, type APIRequestContext } from '@playwright/test'
import { PREVIOUS_ADDRESS, PREVIOUS_FOLDER } from '../previousVersion'
import { readVisits } from './journey'
import {
  addBeer,
  createProfile,
  findCodesIn,
  newName,
  openSession,
  readCollection,
  recordScan,
} from './member'

const BARCODE = '2000000000015'
const COLLECTION = '/api/me/collection'

function readKnownRoutes(): RegExp[] {
  const contract = JSON.parse(readFileSync(`${PREVIOUS_FOLDER}/contracts/decaps-api.json`, 'utf8'))
  return Object.entries<object>(contract.paths)
    .filter(([, methods]) => 'get' in methods)
    .map(([route]) => new RegExp(String.raw`^/api${route.replaceAll(/\{\w+\}/g, '[^/]+')}(\?|$)`))
}

async function findUnreadable(
  now: APIRequestContext,
  before: APIRequestContext,
  addresses: string[],
): Promise<string[]> {
  const answers = await Promise.all(
    addresses.map(async (address) => {
      const readable = (await now.get(address)).ok()
      const answer = readable ? await before.get(address) : null
      return answer === null || answer.ok() ? [] : [`${address} answers ${answer.status()}`]
    }),
  )
  return answers.flat()
}

test('the previous version reads all that this one wrote', async ({ playwright, baseURL }) => {
  const visits = readVisits()
  const routes = readKnownRoutes()
  const addresses = [...new Set(visits.flatMap((visit) => visit.addresses))].filter((address) =>
    routes.some((route) => route.test(address)),
  )
  expect(addresses).toContain(COLLECTION)

  for (const { state } of visits) {
    const now = await playwright.request.newContext({ baseURL, storageState: state })
    const before = await playwright.request.newContext({
      baseURL: PREVIOUS_ADDRESS,
      storageState: state,
    })
    expect(await findUnreadable(now, before, addresses)).toEqual([])
    await Promise.all([now.dispose(), before.dispose()])
  }
})

test('a person signs up and adds beers on the previous version, and this one reads them', async ({
  playwright,
  request,
}) => {
  const username = newName('Retour')
  const before = await playwright.request.newContext({ baseURL: PREVIOUS_ADDRESS })
  await openSession(before, `${username.toLowerCase()}@example.com`, () =>
    findCodesIn(readFileSync(`${PREVIOUS_FOLDER}/api.log`, 'utf8')),
  )
  await createProfile(before, username)
  await recordScan(before, BARCODE)
  await addBeer(before, newName('Revenant '))
  expect(await readCollection(before)).toHaveLength(2)

  const { cookies } = await before.storageState()
  const headers = { cookie: cookies.map(({ name, value }) => `${name}=${value}`).join('; ') }
  const { beers } = await (await request.get(COLLECTION, { headers })).json()
  expect(beers).toHaveLength(2)
  await before.dispose()
})
