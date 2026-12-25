import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { it } from 'node:test'

const PLAYWRIGHT = 'node_modules/@playwright/test/cli.js'
const TEST_LINE = /^ {2}\[.+$/gm

const listTests = (part) =>
  execFileSync(process.execPath, [PLAYWRIGHT, 'test', '--list'], {
    encoding: 'utf8',
    env: { ...process.env, ...part },
  }).match(TEST_LINE) ?? []

it('plays every browser test once when the CI cuts them in two', () => {
  const [first, second] = ['1', '2'].map((part) =>
    listTests({ BROWSER_PART: part, BROWSER_PARTS: '2' }),
  )
  const all = listTests({ BROWSER_PART: '', BROWSER_PARTS: '' })
  assert.equal(first.length + second.length, all.length)
  assert.deepEqual(new Set([...first, ...second]), new Set(all))
  assert.ok(Math.abs(first.length - second.length) <= 1)
})
