import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { it } from 'node:test'

const NEXT_JOB = /\n {2}(?=\w)/
const CONTENT = 'ref: ${{ env.CONTENT }}'

it('tests a version as it goes online, without what master received since', () => {
  const [, jobs = ''] = readFileSync('.github/workflows/ci.yml', 'utf8').split('\njobs:')
  const testing = jobs.split(NEXT_JOB).filter((job) => job.includes('pnpm run verify'))
  const without = testing.filter((job) => !job.includes(CONTENT))
  assert.equal(testing.length, 8)
  assert.deepEqual(without, [])
})
