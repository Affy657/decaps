import { readFileSync } from 'node:fs'
import { waitForSite } from './site.mjs'

const { ADDRESS, VERSION } = process.env
if (!ADDRESS || !VERSION) throw new Error('ADDRESS and VERSION say which site to check.')

const problems = await waitForSite({
  address: ADDRESS,
  version: VERSION,
  config: JSON.parse(readFileSync('infra/firebase-hosting.json', 'utf8')),
})

for (const problem of problems) console.error(`::error title=Site online::${problem}`)
if (problems.length > 0) process.exitCode = 1
else console.log(`${VERSION} is healthy on ${ADDRESS}`)
