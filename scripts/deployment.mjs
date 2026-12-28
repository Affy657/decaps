import { setTimeout as wait } from 'node:timers/promises'
import {
  ALL_TRAFFIC_TO_LATEST,
  API_SERVICE,
  ERASURE_JOB,
  IMAGE_REPOSITORY,
  MIGRATION_JOB,
  REGION,
  candidateAddress,
  finalizedWebVersion,
  goesBack,
  publishedVersion,
  webLabel,
  withCandidate,
  withImage,
} from './deployment-rules.mjs'

const RUN = 'https://run.googleapis.com/v2'
const HOSTING = 'https://firebasehosting.googleapis.com/v1beta1'
const REGISTRY = 'https://artifactregistry.googleapis.com/v1'
const PAUSE = 2000
const OPERATION_ATTEMPTS = 450
const WAKE_UP_ATTEMPTS = 15
const CONNECTION_ATTEMPTS = 5

async function readText(response) {
  const text = await response.text()
  if (!response.ok) throw new Error(`${response.url} answered ${response.status}: ${text}`)
  return text
}

async function repeat(attempt, { pause, times }) {
  const result = await attempt()
  if (result || times === 1) return result
  await pause(PAUSE)
  return repeat(attempt, { pause, times: times - 1 })
}

function reconnecting({ fetch, pause }) {
  const connect = (address, options, times) =>
    fetch(address, options).catch(async (error) => {
      if (error.cause?.code !== 'UND_ERR_CONNECT_TIMEOUT' || times === 1) throw error
      await pause(PAUSE)
      return connect(address, options, times - 1)
    })
  return (address, options) => connect(address, options, CONNECTION_ATTEMPTS)
}

function createGoogle({ token, fetch, pause }) {
  const Authorization = `Bearer ${token}`

  async function request(method, address, content) {
    const response = await fetch(address, {
      method,
      headers: { Authorization, 'Content-Type': 'application/json' },
      body: content && JSON.stringify(content),
    })
    return JSON.parse(await readText(response))
  }

  return {
    request,
    async exists(address) {
      const response = await fetch(address, { headers: { Authorization } })
      if (response.status === 404) return false
      await readText(response)
      return true
    },
    async upload(address, body) {
      const headers = { Authorization, 'Content-Type': 'application/octet-stream' }
      await readText(await fetch(address, { method: 'POST', headers, body }))
    },
    async settle({ name }) {
      const read = async () => {
        const operation = await request('GET', `${RUN}/${name}`)
        return operation.done && operation
      }
      const finished = await repeat(read, { pause, times: OPERATION_ATTEMPTS })
      if (!finished) throw new Error(`${name} is still running after 15 minutes.`)
      if (finished.error) throw new Error(finished.error.message)
    },
  }
}

function createProbe({ fetch, pause }) {
  return {
    async version(address) {
      const response = await fetch(`${address}/api/health`)
      const { version } = JSON.parse(await readText(response))
      return version
    },
    async answers(address) {
      const isUp = async () => {
        const { ok } = await fetch(address)
        return ok
      }
      const up = await repeat(isUp, { pause, times: WAKE_UP_ATTEMPTS })
      if (!up) throw new Error(`${address} does not answer.`)
    },
  }
}

function createWeb({ google, site }) {
  async function listVersions(pageToken = '') {
    const query = new URLSearchParams({ pageSize: '100', pageToken })
    const page = await google.request('GET', `${HOSTING}/sites/${site}/versions?${query}`)
    const next = page.nextPageToken ? await listVersions(page.nextPageToken) : []
    return [...(page.versions ?? []), ...next]
  }

  async function uploadFiles(name, files) {
    const { uploadRequiredHashes, uploadUrl } = await google.request(
      'POST',
      `${HOSTING}/${name}:populateFiles`,
      { files: Object.fromEntries(files.map((file) => [file.address, file.fingerprint])) },
    )
    const contents = new Map(files.map((file) => [file.fingerprint, file.content]))
    await Promise.all(
      (uploadRequiredHashes ?? []).map((fingerprint) =>
        google.upload(`${uploadUrl}/${fingerprint}`, contents.get(fingerprint)),
      ),
    )
  }

  return {
    async online() {
      const { releases } = await google.request(
        'GET',
        `${HOSTING}/sites/${site}/releases?pageSize=1`,
      )
      return releases && publishedVersion(releases[0])
    },
    async find(version) {
      return finalizedWebVersion(await listVersions(), version)
    },
    async prepare(version, { config, files }) {
      const labels = { version: webLabel(version) }
      const { name } = await google.request('POST', `${HOSTING}/sites/${site}/versions`, {
        config,
        labels,
      })
      await uploadFiles(name, files)
      await google.request('PATCH', `${HOSTING}/${name}?updateMask=status`, { status: 'FINALIZED' })
      return name
    },
    async release(name) {
      const query = new URLSearchParams({ versionName: name })
      await google.request('POST', `${HOSTING}/sites/${site}/releases?${query}`, {})
    },
  }
}

export function createDeployment({
  project,
  site,
  token,
  fetch: fetchOnce = globalThis.fetch,
  pause = (duration) => wait(duration),
  log = console.log,
}) {
  const fetch = reconnecting({ fetch: fetchOnce, pause })
  const google = createGoogle({ token, fetch, pause })
  const probe = createProbe({ fetch, pause })
  const web = createWeb({ google, site })
  const location = `projects/${project}/locations/${REGION}`
  const service = `${RUN}/${location}/services/${API_SERVICE}`
  const jobs = `${RUN}/${location}/jobs`
  const app = `https://${site}.web.app`
  const imageOf = (version) =>
    `${REGION}-docker.pkg.dev/${project}/${IMAGE_REPOSITORY}/api:${version}`

  async function update(address, fields, options = {}) {
    const query = new URLSearchParams({ updateMask: Object.keys(fields).join(','), ...options })
    await google.settle(await google.request('PATCH', `${address}?${query}`, fields))
  }

  async function prepareJob(name, version) {
    const job = await google.request('GET', `${jobs}/${name}`)
    const next = withImage(job, imageOf(version))
    await google.settle(await google.request('PATCH', `${jobs}/${name}`, next))
  }

  async function runJob(name) {
    await google.settle(await google.request('POST', `${jobs}/${name}:run`, {}))
  }

  async function migrate(version) {
    log(`Database: migrations of ${version}`)
    await prepareJob(MIGRATION_JOB, version)
    await runJob(MIGRATION_JOB)
    await prepareJob(ERASURE_JOB, version)
  }

  async function shipApi(version) {
    log(`API: ${version} without traffic`)
    const fields = withCandidate(await google.request('GET', service), imageOf(version))
    await update(service, fields, { forceNewRevision: 'true' })
    const candidate = candidateAddress(await google.request('GET', service))
    const answered = await probe.version(candidate)
    if (answered !== version) throw new Error(`${version} was expected, ${answered} answered.`)
    await probe.answers(`${candidate}/api/health/ready`)

    log(`API: all the traffic to ${version}`)
    await update(service, { traffic: ALL_TRAFFIC_TO_LATEST })
  }

  async function shipWeb(version, name) {
    log(`Web app: ${version}`)
    await web.release(name)
    await probe.answers(`${app}/`)
  }

  async function prepareWeb(version, build) {
    const existing = await web.find(version)
    if (existing !== undefined) return existing
    if (build === undefined) throw new Error(`The web app of ${version} is not built.`)
    return web.prepare(version, build)
  }

  return {
    async missingParts(version) {
      const tags = `${REGISTRY}/${location}/repositories/${IMAGE_REPOSITORY}/packages/api/tags`
      return {
        image: !(await google.exists(`${tags}/${version}`)),
        web: (await web.find(version)) === undefined,
      }
    },
    async ship(version, build) {
      const online = await web.online()
      const name = await prepareWeb(version, build)
      if (goesBack(version, online)) {
        log(`Going back from ${online} to ${version}. The database stays as it is.`)
        await shipWeb(version, name)
        await shipApi(version)
      } else {
        await migrate(version)
        await shipApi(version)
        await shipWeb(version, name)
      }
      log(`${version} is online on ${app}`)
    },
    eraseExpired: () => runJob(ERASURE_JOB),
  }
}
