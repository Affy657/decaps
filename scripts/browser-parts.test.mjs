import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const PLAYWRIGHT = 'node_modules/@playwright/test/cli.js'
const TEST_LINE = /^ {2}\[.+$/gm

const listTests = (part) =>
  execFileSync(process.execPath, [PLAYWRIGHT, 'test', '--list'], {
    encoding: 'utf8',
    env: { ...process.env, ...part },
  }).match(TEST_LINE) ?? []

const PART_OF_CI = /\{ phone: (?<phone>\w+), part: (?<part>\d), parts: (?<parts>\d) \}/g

const partsOfCi = () =>
  [...readFileSync('.github/workflows/ci.yml', 'utf8').matchAll(PART_OF_CI)].map(({ groups }) => ({
    BROWSER_PHONE: groups?.phone,
    BROWSER_PART: groups?.part,
    BROWSER_PARTS: groups?.parts,
  }))

it('plays every browser test once when the CI cuts them in parts', () => {
  const all = listTests({ BROWSER_PHONE: '', BROWSER_PART: '', BROWSER_PARTS: '' })
  const played = partsOfCi().flatMap(listTests)
  assert.equal(played.length, all.length)
  assert.deepEqual(new Set(played), new Set(all))
})
