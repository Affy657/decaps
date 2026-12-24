import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { createDeployment } from './deployment.mjs'

const SERVICE = '/v2/projects/p/locations/europe-west1/services/decaps-api'
const JOB = '/v2/projects/p/locations/europe-west1/jobs/decaps-migrate'
const IMAGE = 'europe-west1-docker.pkg.dev/p/decaps/api'
const CANDIDATE = 'https://candidate---decaps-api.run.app'
const SITE = 'https://s.web.app'

const versionOf = (image) => image.split(':').at(-1)

class FakeGoogle {
  constructor() {
    this.events = []
    this.images = new Set(['0.2.0', '0.3.0'])
    this.online = '0.2.0'
    this.deployed = '0.2.0'
    this.migrated = ''
    this.published = '0.2.0'
    this.ready = true
    this.answers = ''
    this.failingOperation = 'none'
    this.uploads = []
    this.webVersions = new Map([
      ['sites/s/versions/old', { status: 'FINALIZED', labels: { version: '0-2-0' } }],
    ])
  }

  service() {
    return {
      template: { containers: [{ image: `${IMAGE}:${this.deployed}` }] },
      latestReadyRevision: `x/revisions/api-${this.online}`,
      trafficStatuses: [
        { percent: 100, revision: `api-${this.online}` },
        { tag: 'candidate', uri: CANDIDATE },
      ],
    }
  }

  operation(name) {
    return { name: `projects/p/locations/europe-west1/operations/${name}` }
  }

  run(method, { pathname, searchParams }, body) {
    if (pathname.includes('/operations/')) {
      return pathname.endsWith(this.failingOperation)
        ? { done: true, error: { message: 'It broke.' } }
        : { done: true, response: {} }
    }
    if (pathname === `${JOB}:run`) {
      this.events.push(`migrate ${this.migrated}`)
      return this.operation('migration')
    }
    if (method === 'GET') return pathname === JOB ? this.job() : this.service()
    if (pathname === JOB) {
      assert.equal(searchParams.get('updateMask'), null, 'Cloud Run replaces a whole job.')
      assert.deepEqual(body.labels, this.job().labels)
      this.migrated = versionOf(body.template.template.containers[0].image)
      return this.operation('job')
    }
    assert.equal(pathname, SERVICE)
    if (searchParams.get('updateMask') === 'template,traffic') {
      assert.equal(searchParams.get('forceNewRevision'), 'true')
      this.deployed = versionOf(body.template.containers[0].image)
      this.events.push(`candidate ${this.deployed}`)
      return this.operation('candidate')
    }
    assert.equal(searchParams.get('updateMask'), 'traffic')
    this.online = this.deployed
    this.events.push(`api ${this.online}`)
    return this.operation('traffic')
  }

  job() {
    const containers = [{ image: `${IMAGE}:0.2.0` }]
    return { labels: { app: 'decaps' }, template: { template: { maxRetries: 0, containers } } }
  }

  hosting(method, { pathname, searchParams }, body) {
    if (pathname.endsWith('/releases') && method === 'GET') {
      const labels = { version: this.published.replaceAll('.', '-') }
      return this.published ? { releases: [{ version: { labels } }] } : {}
    }
    if (method === 'GET') {
      if (searchParams.get('pageToken') !== 'more') return { nextPageToken: 'more' }
      return { versions: Array.from(this.webVersions, ([name, version]) => ({ name, ...version })) }
    }
    if (pathname.endsWith('/releases')) {
      const { labels } = this.webVersions.get(searchParams.get('versionName')) ?? {}
      this.events.push(`web ${labels?.version.replaceAll('-', '.')}`)
      return {}
    }
    if (pathname.endsWith(':populateFiles')) {
      const [, ...missing] = Object.values(body.files)
      return { uploadUrl: 'https://upload.example.com/files', uploadRequiredHashes: missing }
    }
    const name = 'sites/s/versions/new'
    this.webVersions.set(name, { status: 'CREATED', ...this.webVersions.get(name), ...body })
    return { name }
  }

  app(url) {
    if (url.origin === SITE) {
      assert.equal(url.pathname, '/', 'A broken API must not decide the order of the steps.')
      return new Response('<html>')
    }
    if (url.pathname.endsWith('/ready')) return new Response('', { status: this.ready ? 200 : 503 })
    return Response.json({ status: 'healthy', version: this.answers || this.deployed })
  }

  async answer(address, options) {
    const request = new Request(address, options)
    const url = new URL(request.url)
    const isApp = [CANDIDATE, SITE].includes(url.origin)
    assert.equal(request.headers.get('Authorization'), isApp ? null : 'Bearer token')
    if (isApp) return this.app(url)
    if (url.host === 'upload.example.com') {
      this.uploads.push(url.pathname)
      return new Response('')
    }
    if (url.host === 'artifactregistry.googleapis.com') {
      const version = url.pathname.split('/').at(-1) ?? ''
      return new Response('{}', { status: this.images.has(version) ? 200 : 404 })
    }
    const service = url.host === 'run.googleapis.com' ? 'run' : 'hosting'
    return Response.json(
      this[service](request.method, url, JSON.parse((await request.text()) || '{}')),
    )
  }
}

describe('deployment', () => {
  let google
  let deployment
  let lines

  const web = {
    config: { rewrites: [] },
    files: [
      { address: '/index.html', content: Buffer.from('page'), fingerprint: 'aaa' },
      { address: '/assets/app.js', content: Buffer.from('app'), fingerprint: 'bbb' },
    ],
  }

  beforeEach(() => {
    google = new FakeGoogle()
    lines = []
    deployment = createDeployment({
      project: 'p',
      site: 's',
      token: 'token',
      fetch: (address, options) => google.answer(address, options),
      pause: () => Promise.resolve(),
      log: (line) => lines.push(line),
    })
  })

  it('says what is left to build', async () => {
    assert.deepEqual(await deployment.missingParts('0.2.0'), { image: false, web: false })
    assert.deepEqual(await deployment.missingParts('0.3.0'), { image: false, web: true })
    assert.deepEqual(await deployment.missingParts('0.4.0'), { image: true, web: true })
  })

  it('ships a new version: database, API, then web app', async () => {
    await deployment.ship('0.3.0', web)

    assert.deepEqual(google.events, ['migrate 0.3.0', 'candidate 0.3.0', 'api 0.3.0', 'web 0.3.0'])
    assert.deepEqual(google.uploads, ['/files/bbb'])
    assert.equal(lines.at(-1), '0.3.0 is online on https://s.web.app')
  })

  it('goes back without a build: web app first, and the database stays', async () => {
    google.online = '0.3.0'
    google.deployed = '0.3.0'
    google.published = '0.3.0'

    await deployment.ship('0.2.0')

    assert.deepEqual(google.events, ['web 0.2.0', 'candidate 0.2.0', 'api 0.2.0'])
    assert.deepEqual(google.uploads, [])
  })

  it('ships the very first version, when nothing is published yet', async () => {
    google.published = ''

    await deployment.ship('0.3.0', web)

    assert.deepEqual(google.events.at(0), 'migrate 0.3.0')
  })

  it('changes nothing online when the migration fails', async () => {
    google.failingOperation = 'migration'

    await assert.rejects(deployment.ship('0.3.0', web), /It broke/)
    assert.deepEqual(google.events, ['migrate 0.3.0'])
  })

  it('gives no traffic to a version that does not reach the database', async () => {
    google.ready = false

    await assert.rejects(deployment.ship('0.3.0', web), /health\/ready/)
    assert.equal(google.online, '0.2.0')
  })

  it('gives no traffic to a version that is not the one asked for', async () => {
    google.answers = '0.2.0'

    await assert.rejects(deployment.ship('0.3.0', web), /0\.3\.0/)
    assert.equal(google.online, '0.2.0')
  })

  it('refuses to ship a web app that was never built', async () => {
    await assert.rejects(deployment.ship('0.3.0'), /web app of 0\.3\.0/)
    assert.deepEqual(google.events, [])
  })

  it('repeats what Google answers when it refuses', async () => {
    const refused = createDeployment({
      project: 'p',
      site: 's',
      token: 'token',
      fetch: async () => new Response('Permission denied', { status: 403 }),
    })
    await assert.rejects(refused.missingParts('0.3.0'), /403.*Permission denied/s)
  })
})
