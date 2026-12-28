import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { matchesGlob } from 'node:path/posix'
import { describe, it } from 'node:test'
import {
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

const LATEST = 'TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST'
const REVISION = 'TRAFFIC_TARGET_ALLOCATION_TYPE_REVISION'
const service = {
  template: {
    revision: 'decaps-api-00003-abc',
    serviceAccount: 'decaps-api@example.com',
    containers: [{ image: 'api:0.2.0', env: [{ name: 'ConnectionStrings__Decaps' }] }],
  },
  latestReadyRevision: 'projects/p/locations/l/services/decaps-api/revisions/decaps-api-00003-abc',
  trafficStatuses: [{ type: LATEST, percent: 100 }],
}

describe('goesBack', () => {
  it('sees a return to an older version', () => {
    assert.equal(goesBack('0.2.0', '0.10.0'), true)
  })

  it('sees a newer version, the same one again, and a first deployment as going forward', () => {
    assert.equal(goesBack('0.10.0', '0.2.0'), false)
    assert.equal(goesBack('0.2.0', '0.2.0'), false)
    assert.equal(goesBack('0.2.0', undefined), false)
  })
})

describe('withCandidate', () => {
  it('changes the image only, and leaves the name of the revision to Cloud Run', () => {
    assert.deepEqual(withCandidate(service, 'api:0.3.0').template, {
      serviceAccount: 'decaps-api@example.com',
      containers: [{ image: 'api:0.3.0', env: [{ name: 'ConnectionStrings__Decaps' }] }],
    })
  })

  it('keeps the traffic on the version that serves today', () => {
    assert.deepEqual(withCandidate(service, 'api:0.3.0').traffic, [
      { type: REVISION, revision: 'decaps-api-00003-abc', percent: 100 },
      { type: LATEST, percent: 0, tag: 'candidate' },
    ])
  })

  it('keeps the traffic where a deployment that stopped halfway left it', () => {
    const halfway = {
      ...service,
      trafficStatuses: [
        { type: REVISION, revision: 'decaps-api-00002-xyz', percent: 100 },
        { type: LATEST, tag: 'candidate', uri: 'https://candidate---decaps-api.run.app' },
      ],
    }
    assert.equal(withCandidate(halfway, 'api:0.3.0').traffic[0].revision, 'decaps-api-00002-xyz')
  })
})

const jobOf = (image) => ({
  labels: { app: 'decaps' },
  template: {
    taskCount: 1,
    template: { maxRetries: 0, containers: [{ args: ['migrate'], image }] },
  },
})

describe('withImage', () => {
  it('changes the image only', () => {
    assert.deepEqual(withImage(jobOf('api:0.2.0'), 'api:0.3.0'), jobOf('api:0.3.0'))
  })
})

describe('candidateAddress', () => {
  it('finds the address that only the candidate answers on', () => {
    const trafficStatuses = [
      { type: REVISION, revision: 'decaps-api-00002-xyz', percent: 100 },
      { type: LATEST, tag: 'candidate', uri: 'https://candidate---decaps-api.run.app' },
    ]
    assert.equal(candidateAddress({ trafficStatuses }), 'https://candidate---decaps-api.run.app')
  })

  it('stops when Cloud Run gave none', () => {
    assert.throws(() => candidateAddress(service), /no address/)
  })
})

describe('publishedVersion', () => {
  it('reads the number that the site serves', () => {
    assert.equal(publishedVersion({ version: { labels: { version: '0-10-2' } } }), '0.10.2')
  })

  it('knows nothing of a site that was turned off or published by hand', () => {
    assert.equal(publishedVersion({ version: undefined }), undefined)
    assert.equal(publishedVersion({ version: {} }), undefined)
  })
})

describe('finalizedWebVersion', () => {
  const versions = [
    { name: 'sites/s/versions/1', status: 'FINALIZED', labels: { version: '0-2-0' } },
    { name: 'sites/s/versions/2', status: 'CREATED', labels: { version: '0-3-0' } },
    { name: 'sites/s/versions/3', status: 'FINALIZED' },
  ]

  it('finds a complete publication by its number', () => {
    assert.equal(webLabel('0.2.0'), '0-2-0')
    assert.equal(finalizedWebVersion(versions, '0.2.0'), 'sites/s/versions/1')
  })

  it('ignores a publication that was never finished', () => {
    assert.equal(finalizedWebVersion(versions, '0.3.0'), undefined)
  })
})

describe('names shared with Terraform', () => {
  const cloudRun = readFileSync('infra/terraform/modules/cloud-run-api/main.tf', 'utf8')
  const hosting = JSON.parse(readFileSync('infra/firebase-hosting.json', 'utf8'))
  const servedBy = (address) => {
    const rewrite = hosting.rewrites.find(({ glob }) => matchesGlob(address, glob))
    return rewrite?.run?.serviceId ?? rewrite?.path
  }

  it('are the same on both sides', () => {
    assert.match(
      cloudRun,
      new RegExp(`"google_cloud_run_v2_service" "this" {\\s+name += "${API_SERVICE}"`),
    )
    for (const job of [MIGRATION_JOB, ERASURE_JOB]) {
      const command = job.replace('decaps-', '')
      assert.match(cloudRun, new RegExp(`commands += toset\\(\\[.*"${command}".*\\]\\)`))
    }
    assert.match(
      readFileSync('infra/terraform/modules/artifact-registry/main.tf', 'utf8'),
      new RegExp(`repository_id = "${IMAGE_REPOSITORY}"`),
    )
    assert.match(
      readFileSync('infra/terraform/main.tf', 'utf8'),
      new RegExp(`region += "${REGION}"`),
    )
  })

  it('lead the web app to the API', () => {
    const [api] = hosting.rewrites
    assert.deepEqual(api, { glob: '/api/**', run: { serviceId: API_SERVICE, region: REGION } })
  })

  it('let Claude read where to ask for an access', () => {
    for (const address of [
      '/.well-known/oauth-authorization-server',
      '/.well-known/oauth-protected-resource/api/mcp',
    ]) {
      assert.equal(servedBy(address), API_SERVICE, address)
    }
  })

  it('let the API serve the page of a member and of a beer, and nothing else outside /api', () => {
    for (const address of ['/adrien', '/Zo%C3%A9', '/jean.michel', '/beers/3']) {
      assert.equal(servedBy(address), API_SERVICE, address)
    }
    for (const address of [
      '/app',
      '/app/collection/1',
      '/design',
      '/legal',
      '/privacy',
      '/a/b',
      '/beers/3/4',
    ]) {
      assert.equal(servedBy(address), '/index.html', address)
    }
    assert.equal(servedBy('/assets/gone.js'), undefined)
  })
})

describe('the cache of the web app', () => {
  const hosting = JSON.parse(readFileSync('infra/firebase-hosting.json', 'utf8'))

  function cacheOf(address) {
    const matching = hosting.headers.filter(({ glob }) => matchesGlob(address, glob))
    return Object.assign({}, ...matching.map(({ headers }) => headers))['Cache-Control']
  }

  it('leaves the answers of the API as the API sent them', () => {
    for (const address of ['/api/me', '/api/beers/3/photo'])
      assert.equal(cacheOf(address), undefined, address)
  })

  it('asks for the pages again at each visit', () => {
    for (const address of ['/', '/index.html', '/sw.js', '/beers/3', '/apiary'])
      assert.equal(cacheOf(address), 'no-cache', address)
  })

  it('keeps for good the files named after their content', () => {
    assert.equal(cacheOf('/assets/index-a1b2.js'), 'public, max-age=31536000, immutable')
  })
})
