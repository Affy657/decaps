import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { beforeEach, describe, it } from 'node:test'
import { waitForSite } from './site.mjs'

const ADDRESS = 'https://s.web.app'
const VERSION = '0.7.0'
const CONFIG = JSON.parse(readFileSync('infra/firebase-hosting.json', 'utf8'))
const [{ headers: PROTECTIONS }] = CONFIG.headers
const PAGE =
  '<html><script type="module" crossorigin src="/assets/index-a1.js"></script><div id="root"></div></html>'

const html = (status, headers) =>
  new Response(PAGE, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...PROTECTIONS, ...headers },
  })
const script = (text, cache) =>
  new Response(text, {
    headers: { 'Content-Type': 'text/javascript', 'Cache-Control': cache, ...PROTECTIONS },
  })
const json = (content, status) =>
  Response.json(content, { status, headers: { 'Cache-Control': 'no-store' } })

const fresh = { 'Cache-Control': 'no-cache' }

function healthySite() {
  return new Map([
    ['/', () => html(200, fresh)],
    ['/app', () => html(200, fresh)],
    ['/legal', () => html(200, fresh)],
    ['/privacy', () => html(200, fresh)],
    ['/nobody.here', () => html(404, { 'Cache-Control': 'no-store' })],
    [
      '/assets/index-a1.js',
      () => script(`track("${VERSION}")`, 'public, max-age=31536000, immutable'),
    ],
    ['/sw.js', () => script('precache()', 'no-cache')],
    ['/api/health', () => json({ status: 'healthy', version: VERSION }, 200)],
    ['/api/health/ready', () => json({ status: 'healthy', version: VERSION }, 200)],
    ['/.well-known/oauth-authorization-server', () => json({ issuer: ADDRESS }, 200)],
    ['/.well-known/oauth-protected-resource/api/mcp', () => json({ resource: ADDRESS }, 200)],
    ['/api/nowhere', () => json({ code: 'unexpected' }, 401)],
  ])
}

describe('waitForSite', () => {
  let site
  let pauses

  const check = () =>
    waitForSite({
      address: ADDRESS,
      version: VERSION,
      config: CONFIG,
      fetch: (address) => {
        const { origin, pathname } = new URL(address)
        assert.equal(origin, ADDRESS)
        return Promise.resolve(site.get(pathname)?.() ?? new Response('', { status: 500 }))
      },
      pause: () => {
        pauses += 1
        return Promise.resolve()
      },
    })

  beforeEach(() => {
    site = healthySite()
    pauses = 0
  })

  it('finds nothing wrong on a healthy site', async () => {
    assert.deepEqual(await check(), [])
    assert.equal(pauses, 0)
  })

  it('waits for the new version to reach everyone', async () => {
    const recent = site.get('/api/health')
    site.set('/api/health', () => {
      site.set('/api/health', recent)
      return json({ version: '0.6.0' }, 200)
    })
    assert.deepEqual(await check(), [])
    assert.equal(pauses, 1)
  })

  it('stops waiting, and says what is wrong', async () => {
    site.set('/api/health/ready', () => json({ status: 'unhealthy' }, 503))
    assert.deepEqual(await check(), ['/api/health/ready answers 503 instead of 200'])
    assert.equal(pauses, 9)
  })

  it('says when an address does not answer at all', async () => {
    site.set('/legal', () => {
      throw new TypeError('fetch failed')
    })
    assert.deepEqual(await check(), ['/legal does not answer: TypeError: fetch failed'])
  })

  it('recognizes the version of the API', async () => {
    site.set('/api/health', () => json({ version: '0.6.0' }, 200))
    assert.deepEqual(await check(), ['/api/health does not hold 0.7.0'])
  })

  it('recognizes the version of the web app', async () => {
    site.set('/assets/index-a1.js', () =>
      script('track("0.6.0")', 'public, max-age=31536000, immutable'),
    )
    assert.deepEqual(await check(), ['/assets/index-a1.js does not hold 0.7.0'])
  })

  it('asks for each protection on a page served by the API', async () => {
    site.set('/nobody.here', () => {
      const answer = html(404)
      answer.headers.delete('Content-Security-Policy')
      answer.headers.set('X-Frame-Options', 'SAMEORIGIN')
      return answer
    })
    assert.deepEqual(await check(), [
      '/nobody.here sends no Content-Security-Policy',
      '/nobody.here sends X-Frame-Options: SAMEORIGIN instead of DENY',
    ])
  })

  it('accepts the longer secure connection that Firebase asks for on its own addresses', async () => {
    const longer = 'max-age=31556926; includeSubDomains; preload'
    site.set('/legal', () => html(200, { ...fresh, 'Strict-Transport-Security': longer }))
    assert.deepEqual(await check(), [])
  })

  it('refuses a shorter secure connection', async () => {
    const shorter = 'max-age=300; includeSubDomains'
    site.set('/legal', () => html(200, { ...fresh, 'Strict-Transport-Security': shorter }))
    assert.deepEqual(await check(), [
      `/legal sends Strict-Transport-Security: ${shorter} instead of ${PROTECTIONS['Strict-Transport-Security']}`,
    ])
  })

  it('refuses a page of the app that a phone would keep', async () => {
    site.set('/app', () => html(200, { 'Cache-Control': 'max-age=3600' }))
    assert.deepEqual(await check(), ['/app sends Cache-Control: max-age=3600 instead of no-cache'])
  })

  it('refuses a page without the app', async () => {
    site.set('/', () => new Response('Site Not Found', { headers: { ...PROTECTIONS, ...fresh } }))
    assert.deepEqual(await check(), ['/ does not hold <div id="root">', '/ starts no script'])
  })

  it('refuses an answer of the API that a cache could keep', async () => {
    site.set('/api/nowhere', () => Response.json({}, { status: 401 }))
    assert.deepEqual(await check(), ['/api/nowhere sends no Cache-Control'])
  })
})
