import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, describe, it } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { readWebFiles } from './deployment-files.mjs'

describe('readWebFiles', () => {
  const folder = mkdtempSync(join(tmpdir(), 'decaps-web-'))
  after(() => rmSync(folder, { recursive: true }))

  it('compresses every file and names it by its address and its fingerprint', () => {
    mkdirSync(join(folder, 'assets'))
    writeFileSync(join(folder, 'index.html'), '<html>')
    writeFileSync(join(folder, 'assets', 'app.js'), 'start()')

    const files = readWebFiles(folder)

    assert.deepEqual(
      new Set(files.map(({ address }) => address)),
      new Set(['/assets/app.js', '/index.html']),
    )
    for (const { content, fingerprint } of files) {
      assert.equal(fingerprint, createHash('sha256').update(content).digest('hex'))
    }
    const page = files.find(({ address }) => address === '/index.html')
    assert.equal(gunzipSync(page?.content ?? '').toString(), '<html>')
  })

  it('refuses a folder without a home page', () => {
    assert.throws(() => readWebFiles(join(folder, 'assets')), /index\.html/)
  })
})
