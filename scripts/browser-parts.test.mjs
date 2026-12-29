import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const PLAYWRIGHT = 'node_modules/@playwright/test/cli.js'
const TEST_LINE = /^ {2}\[.+$/gm
const GROUP = /^ {2}\[(?<project>[^\]]+)\] › (?<file>[^:]+)/
const PARTS_OF_CI = /^ +part: \[(?<parts>[\d, ]+)\]$/m

const listTests = (part) =>
  execFileSync(process.execPath, [PLAYWRIGHT, 'test', '--list'], {
    encoding: 'utf8',
    env: { ...process.env, ...part },
  }).match(TEST_LINE) ?? []

const listParts = () => {
  const found = PARTS_OF_CI.exec(readFileSync('.github/workflows/ci.yml', 'utf8'))
  assert.ok(found?.groups, 'ci.yml no longer lists the parts of the browser tests')
  const numbers = found.groups.parts.split(', ')
  return numbers.map((part) =>
    listTests({ BROWSER_PART: part, BROWSER_PARTS: String(numbers.length) }),
  )
}

const groupOf = (line) => {
  const { project, file } = GROUP.exec(line)?.groups ?? {}
  return `${project} ${file}`
}

const all = listTests({ BROWSER_PART: '', BROWSER_PARTS: '' })
const parts = listParts()

it('plays every browser test once when the CI cuts them in parts', () => {
  const played = parts.flat()
  assert.equal(played.length, all.length)
  assert.deepEqual(new Set(played), new Set(all))
})

it('gives each part the same share of every file, slow or fast', () => {
  const uneven = [...new Set(all.map(groupOf))].filter((group) => {
    const shares = parts.map((tests) => tests.filter((line) => groupOf(line) === group).length)
    return Math.max(...shares) - Math.min(...shares) > 1
  })
  assert.deepEqual(uneven, [])
})
