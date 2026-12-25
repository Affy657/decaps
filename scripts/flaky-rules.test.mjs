import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { describeFlakyTest, findFlakyTests } from './flaky-rules.mjs'

const SUMMARY = [
  '[3/2] [iphone] › e2e/scan.spec.ts:3:1 › stands',
  '  1 failed',
  '    [android] › e2e/scan.spec.ts:9:1 › falls ───────────────',
  '  2 flaky',
  '    [iphone] › e2e/scan.spec.ts:2:1 › scans › a beer ───────────────',
  '    [android] › e2e/removal.spec.ts:7:1 › removes a beer ',
  '  1 passed (955ms)',
].join('\n')

describe('findFlakyTests', () => {
  it('names the tests that passed only on another try', () => {
    assert.deepEqual(findFlakyTests(SUMMARY), [
      '[iphone] › e2e/scan.spec.ts:2:1 › scans › a beer',
      '[android] › e2e/removal.spec.ts:7:1 › removes a beer',
    ])
  })

  it('reads a colored output', () => {
    const colored =
      '\u001B[33m  1 flaky\u001B[39m\n\u001B[33m    [iphone] › a.spec.ts:2:1 › scans ──\u001B[39m'
    assert.deepEqual(findFlakyTests(colored), ['[iphone] › a.spec.ts:2:1 › scans'])
  })

  it('finds nothing in the output of a steady run', () => {
    assert.deepEqual(findFlakyTests('  11 passed (54.1s)\n'), [])
  })
})

describe('describeFlakyTest', () => {
  it('writes a warning that GitHub shows on the pull request', () => {
    assert.equal(
      describeFlakyTest('[iphone] › scans 100%', { onGitHub: true }),
      '::warning title=Flaky test::[iphone] › scans 100%25',
    )
  })

  it('writes a plain line on a computer', () => {
    assert.equal(
      describeFlakyTest('[iphone] › scans', { onGitHub: false }),
      'FLAKY [iphone] › scans',
    )
  })
})
