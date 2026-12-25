import { randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { test as base, type BrowserContext } from '@playwright/test'

const VISITS = 'test-results/visits'

interface Visit {
  readonly addresses: readonly string[]
  readonly state: Awaited<ReturnType<BrowserContext['storageState']>>
}

export function forgetVisits(): void {
  rmSync(VISITS, { recursive: true, force: true })
  mkdirSync(VISITS, { recursive: true })
}

export const readVisits = (): Visit[] =>
  readdirSync(VISITS).map((file) => JSON.parse(readFileSync(`${VISITS}/${file}`, 'utf8')))

export const test = base.extend({
  context: async ({ context }, play) => {
    const addresses = new Set<string>()
    context.on('request', (request) => {
      const { pathname, search } = new URL(request.url())
      if (request.method() === 'GET' && pathname.startsWith('/api/')) {
        addresses.add(`${pathname}${search}`)
      }
    })
    await play(context)
    const visit: Visit = { addresses: [...addresses], state: await context.storageState() }
    writeFileSync(`${VISITS}/${randomUUID()}.json`, JSON.stringify(visit))
  },
})
