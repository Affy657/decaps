import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { readWebFiles } from './deployment-files.mjs'
import { createDeployment } from './deployment.mjs'

const [step] = process.argv.slice(2)
const { VERSION, GCP_PROJECT_ID, WEB_SITE, GOOGLE_OAUTH_ACCESS_TOKEN } = process.env
const { WEB_BUILD, GITHUB_OUTPUT = '/dev/stdout' } = process.env

const deployment = createDeployment({
  project: GCP_PROJECT_ID,
  site: WEB_SITE,
  token: GOOGLE_OAUTH_ACCESS_TOKEN,
})

function readBuild(folder) {
  if (!existsSync(folder)) return undefined
  return {
    config: JSON.parse(readFileSync(`${folder}/firebase-hosting.json`, 'utf8')),
    files: readWebFiles(`${folder}/dist`),
  }
}

const steps = {
  async plan() {
    const { image, web } = await deployment.missingParts(VERSION)
    console.log(`To build for ${VERSION}: image ${image}, web app ${web}`)
    appendFileSync(GITHUB_OUTPUT, `image=${image}\nweb=${web}\n`)
  },
  ship: () => deployment.ship(VERSION, readBuild(WEB_BUILD)),
  'erase-expired': () => deployment.eraseExpired(),
}

if (!Object.hasOwn(steps, step))
  throw new Error('Usage: node scripts/deploy.mjs plan|ship|erase-expired')
await steps[step]()
