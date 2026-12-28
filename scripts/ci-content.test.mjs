import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const NEXT_JOB = /\n {2}(?=\w)/
const CONTENT = 'ref: ${{ env.CONTENT }}'
const UNLESS_DOCUMENTS = "needs.tested.outputs.documents != 'true'"

const readJobs = () => {
  const [, jobs = ''] = readFileSync('.github/workflows/ci.yml', 'utf8').split('\njobs:')
  return jobs.split(NEXT_JOB)
}

it('tests a version as it goes online, without what master received since', () => {
  const testing = readJobs().filter((job) => job.includes('pnpm run verify'))
  const without = testing.filter((job) => !job.includes(CONTENT))
  assert.equal(testing.length, 8)
  assert.deepEqual(without, [])
})

it('plays only the rules and the search of secrets when documents alone changed', () => {
  const played = readJobs().filter((job) => !job.includes(UNLESS_DOCUMENTS))
  const names = played.map((job) => job.trim().split(':', 1)[0]).filter((name) => name !== '')
  assert.deepEqual(names, ['tested', 'rules', 'security'])
})
