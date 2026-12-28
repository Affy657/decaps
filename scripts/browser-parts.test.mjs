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

const partsOfCi = () =>
  /part: \[(?<list>[\d, ]+)\]/
    .exec(readFileSync('.github/workflows/ci.yml', 'utf8'))
    ?.groups?.list?.split(', ') ?? []

it('plays every browser test once when the CI cuts them in parts', () => {
  const numbers = partsOfCi()
  const parts = numbers.map((part) =>
    listTests({ BROWSER_PART: part, BROWSER_PARTS: String(numbers.length) }),
  )
  const all = listTests({ BROWSER_PART: '', BROWSER_PARTS: '' })
  const played = parts.flat()
  assert.equal(played.length, all.length)
  assert.deepEqual(new Set(played), new Set(all))
  const sizes = parts.map(({ length }) => length)
  assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1)
})
